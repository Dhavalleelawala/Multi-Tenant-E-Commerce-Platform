import PDFDocument from "pdfkit";

function money(n) {
  const v = Number(n) || 0;
  return `Rs. ${v.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function customerName(user) {
  if (!user) return "Customer";
  if (user.fullName) return user.fullName;
  const parts = [user.firstName, user.lastName].filter(Boolean);
  return parts.length ? parts.join(" ") : user.email || "Customer";
}

/** Draw text without triggering PDFKit auto page-breaks */
function drawText(doc, text, x, y, options = {}) {
  doc.text(String(text ?? ""), x, y, {
    lineBreak: false,
    ...options,
    // Explicit height keeps PDFKit from spilling onto a new page
    ...(options.width && !options.height
      ? { height: options.maxHeight || 60 }
      : {}),
  });
}

/**
 * Build a Flipkart-style tax invoice PDF (single page for typical orders).
 */
export function buildInvoicePdf({ order, items, store, customer }) {
  return new Promise((resolve, reject) => {
    try {
      // margin: 0 — we position everything manually (footer near edge was causing blank page 2)
      const doc = new PDFDocument({
        size: "A4",
        margin: 0,
        bufferPages: true,
        info: {
          Title: `Invoice ${order.orderNumber}`,
          Author: store?.storeName || "MultiCommerce",
        },
      });

      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width; // 595.28
      const pageHeight = doc.page.height; // 841.89
      const left = 40;
      const right = pageWidth - 40;
      const contentWidth = right - left;
      const footerTop = pageHeight - 28;
      const contentBottom = footerTop - 16;
      const invoiceNo = `INV-${String(order.orderNumber || order._id).replace(/^ORD-/, "")}`;

      // Top accent bar
      doc.rect(0, 0, pageWidth, 8).fill("#2874F0");

      // Header
      doc.fillColor("#111827").font("Helvetica-Bold").fontSize(18);
      drawText(doc, "Tax Invoice", left, 24);

      doc.font("Helvetica").fontSize(8).fillColor("#6B7280");
      drawText(doc, "Original for Recipient", left, 46);

      doc.fillColor("#2874F0").font("Helvetica-Bold").fontSize(13);
      drawText(doc, "MultiCommerce", left + contentWidth / 2, 24, {
        width: contentWidth / 2,
        align: "right",
      });
      doc.fillColor("#6B7280").font("Helvetica").fontSize(8);
      drawText(doc, "Marketplace invoice", left + contentWidth / 2, 42, {
        width: contentWidth / 2,
        align: "right",
      });

      doc
        .moveTo(left, 62)
        .lineTo(right, 62)
        .strokeColor("#E5E7EB")
        .lineWidth(1)
        .stroke();

      // Meta strip
      let y = 72;
      doc.fillColor("#111827").font("Helvetica-Bold").fontSize(8);
      drawText(doc, "Invoice Number", left, y);
      drawText(doc, "Order ID", left + 140, y);
      drawText(doc, "Order Date", left + 290, y);
      drawText(doc, "Invoice Date", left + 410, y);

      y += 12;
      doc.font("Helvetica").fontSize(8).fillColor("#374151");
      drawText(doc, invoiceNo, left, y, { width: 130, maxHeight: 20 });
      drawText(doc, String(order.orderNumber || "-"), left + 140, y, {
        width: 140,
        maxHeight: 20,
      });
      drawText(doc, formatDate(order.createdAt), left + 290, y, {
        width: 110,
        maxHeight: 20,
      });
      drawText(doc, formatDate(order.paidAt || order.createdAt), left + 410, y, {
        width: 110,
        maxHeight: 20,
      });

      y += 24;
      doc
        .moveTo(left, y)
        .lineTo(right, y)
        .strokeColor("#E5E7EB")
        .stroke();
      y += 12;

      // Sold by / Bill to
      const colW = (contentWidth - 16) / 2;
      const soldLines = [
        store?.storeName || "Seller",
        store?.address || "",
        store?.email ? `Email: ${store.email}` : "",
        store?.phone ? `Phone: ${store.phone}` : "",
      ].filter(Boolean);

      const billLines = order.shippingAddress
        ? [
            order.shippingAddress.fullName,
            order.shippingAddress.addressLine,
            order.shippingAddress.locality,
            `${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`,
            order.shippingAddress.phone
              ? `Phone: ${order.shippingAddress.phone}`
              : "",
          ].filter(Boolean)
        : [
            customerName(customer),
            customer?.email ? `Email: ${customer.email}` : "",
            customer?.phoneNumber ? `Phone: ${customer.phoneNumber}` : "",
          ].filter(Boolean);

      doc.font("Helvetica-Bold").fontSize(9).fillColor("#111827");
      drawText(doc, "Sold By", left, y);
      drawText(doc, "Ship / Bill To", left + colW + 16, y);
      y += 14;

      doc.font("Helvetica").fontSize(8).fillColor("#374151");
      const blockStart = y;
      soldLines.forEach((line, i) => {
        drawText(doc, line, left, blockStart + i * 12, {
          width: colW,
          maxHeight: 12,
        });
      });
      billLines.forEach((line, i) => {
        drawText(doc, line, left + colW + 16, blockStart + i * 12, {
          width: colW,
          maxHeight: 12,
        });
      });
      y = blockStart + Math.max(soldLines.length, billLines.length, 3) * 12 + 12;

      // Payment strip
      doc.roundedRect(left, y, contentWidth, 32, 4).fill("#F3F4F6");
      doc.fillColor("#111827").font("Helvetica-Bold").fontSize(8);
      drawText(
        doc,
        `Payment: ${order.paymentMethod || "-"}  |  Status: ${order.paymentStatus || "-"}`,
        left + 10,
        y + 6,
        { width: contentWidth - 20, maxHeight: 12 }
      );
      if (order.paymentId) {
        doc.font("Helvetica").fontSize(7).fillColor("#6B7280");
        drawText(doc, `Txn / Payment ID: ${order.paymentId}`, left + 10, y + 18, {
          width: contentWidth - 20,
          maxHeight: 10,
        });
      }
      y += 44;

      // Table header
      const cols = {
        no: { x: left, w: 24 },
        desc: { x: left + 24, w: 246 },
        qty: { x: left + 270, w: 36 },
        unit: { x: left + 306, w: 90 },
        total: { x: left + 396, w: contentWidth - 396 },
      };

      doc.rect(left, y, contentWidth, 20).fill("#2874F0");
      doc.fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(8);
      drawText(doc, "#", cols.no.x + 4, y + 6);
      drawText(doc, "Description", cols.desc.x, y + 6);
      drawText(doc, "Qty", cols.qty.x, y + 6, {
        width: cols.qty.w,
        align: "right",
      });
      drawText(doc, "Unit Price", cols.unit.x, y + 6, {
        width: cols.unit.w,
        align: "right",
      });
      drawText(doc, "Total", cols.total.x, y + 6, {
        width: cols.total.w - 4,
        align: "right",
      });
      y += 24;

      const rows = Array.isArray(items) ? items : [];
      const rowMax = 18; // keep compact on one page
      const visibleRows = rows.slice(0, rowMax);

      visibleRows.forEach((item, index) => {
        const product = item.productId || {};
        const name = product.name || "Product";
        const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
        let title = `${name}${variant}`;
        if (title.length > 70) title = `${title.slice(0, 67)}...`;

        const qty = Number(item.quantity) || 0;
        const unit = Number(item.price) || 0;
        const lineTotal = unit * qty;
        const rowHeight = 18;

        // If we somehow run out of room, stop adding rows (avoid blank page)
        if (y + rowHeight + 120 > contentBottom) {
          return;
        }

        if (index % 2 === 0) {
          doc.rect(left, y - 2, contentWidth, rowHeight).fill("#F9FAFB");
        }

        doc.fillColor("#111827").font("Helvetica").fontSize(8);
        drawText(doc, String(index + 1), cols.no.x + 4, y);
        drawText(doc, title, cols.desc.x, y, {
          width: cols.desc.w - 4,
          maxHeight: 14,
        });
        drawText(doc, String(qty), cols.qty.x, y, {
          width: cols.qty.w,
          align: "right",
        });
        drawText(doc, money(unit), cols.unit.x, y, {
          width: cols.unit.w,
          align: "right",
        });
        doc.font("Helvetica-Bold");
        drawText(doc, money(lineTotal), cols.total.x, y, {
          width: cols.total.w - 4,
          align: "right",
        });

        y += rowHeight;
      });

      if (!visibleRows.length) {
        doc.fillColor("#6B7280").font("Helvetica").fontSize(8);
        drawText(doc, "No line items found for this order.", left, y);
        y += 18;
      } else if (rows.length > visibleRows.length) {
        doc.fillColor("#6B7280").font("Helvetica").fontSize(7);
        drawText(
          doc,
          `Showing ${visibleRows.length} of ${rows.length} items.`,
          left,
          y
        );
        y += 14;
      }

      y += 4;
      doc
        .moveTo(left, y)
        .lineTo(right, y)
        .strokeColor("#D1D5DB")
        .stroke();
      y += 10;

      // Totals
      const totalsX = left + contentWidth - 210;
      const totals = [
        ["Item Total", money(order.subtotal)],
        ["Shipping Fee", money(order.shippingFee)],
        ["Tax", money(order.tax)],
      ];

      doc.font("Helvetica").fontSize(8).fillColor("#374151");
      for (const [label, value] of totals) {
        drawText(doc, label, totalsX, y, { width: 100 });
        drawText(doc, value, totalsX + 100, y, { width: 110, align: "right" });
        y += 14;
      }

      doc.rect(totalsX - 6, y - 2, 216, 24).fill("#EEF5FF");
      doc.fillColor("#111827").font("Helvetica-Bold").fontSize(10);
      drawText(doc, "Grand Total", totalsX, y + 5, { width: 100 });
      drawText(doc, money(order.totalAmount), totalsX + 100, y + 5, {
        width: 110,
        align: "right",
      });
      y += 34;

      if (y + 36 < contentBottom) {
        doc.fillColor("#6B7280").font("Helvetica").fontSize(7);
        drawText(
          doc,
          "Prices are inclusive of applicable taxes where charged. This is a computer-generated invoice and does not require a physical signature.",
          left,
          y,
          { width: contentWidth, maxHeight: 24 }
        );
        y += 22;

        doc.font("Helvetica-Bold").fontSize(8).fillColor("#111827");
        drawText(doc, "Thank you for shopping with us!", left, y);
        doc.font("Helvetica").fontSize(7).fillColor("#6B7280");
        drawText(
          doc,
          "For support, contact the seller using the email/phone on this invoice.",
          left,
          y + 12,
          { width: contentWidth, maxHeight: 12 }
        );
      }

      // Footer on every buffered page (normally just 1)
      const pageRange = doc.bufferedPageRange();
      for (let i = 0; i < pageRange.count; i += 1) {
        doc.switchToPage(pageRange.start + i);
        doc.rect(0, footerTop, pageWidth, pageHeight - footerTop).fill("#2874F0");
        doc.fillColor("#FFFFFF").fontSize(7).font("Helvetica");
        drawText(
          doc,
          `Order ${order.orderNumber || ""}  ·  ${invoiceNo}`,
          left,
          footerTop + 8,
          { width: contentWidth, align: "center" }
        );
      }

      // Drop accidental blank trailing pages
      // PDFKit can't easily delete pages; bufferPages + no overflow text prevents them.

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
