import React, { use } from 'react';
import { Form, Button, Col, Row, Stack } from 'react-bootstrap';
import { useState } from 'react';
import { Link } from "react-router-dom";
const register = () => {
  const [userDetails, setUserDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    role: ""
  });

  function updateUserDetails(event) {
    setUserDetails((prev) => (
      {
        ...prev, [event.target.name]: event.target.value
      }
    ));
  }

  function handleSubmit(e) {
    e.preventDefault();
    console.log(userDetails);
    setUserDetails({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      phone: "",
      role: ""
    })
    // Call your API here
  }


  return (
    <>
      <Stack gap={3}>
        <div>
          <Form onSubmit={handleSubmit}>
            <Row className="mb-3">
              <Form.Group as={Col} controlId="formGridEmail">
                {/* <Form.Label>FirstName</Form.Label> */}
                <Form.Control type="text" name="firstName" required placeholder="FirstName" value={userDetails.firstName} onChange={updateUserDetails} />
              </Form.Group>

              <Form.Group as={Col} controlId="formGridPassword">
                {/* <Form.Label>LastName</Form.Label> */}
                <Form.Control type="text" name="lastName" required placeholder="LastName" value={userDetails.lastName} onChange={updateUserDetails} />
              </Form.Group>
            </Row>

            <Form.Group className="mb-3" controlId="formGridAddress1">
              {/* <Form.Label>Enail Address</Form.Label> */}
              <Form.Control type="email" name="email" required placeholder="Email Address" value={userDetails.email} onChange={updateUserDetails} />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formGridAddress2">
              {/* <Form.Label>Password</Form.Label> */}
              <Form.Control type="password" name="password" required placeholder="Password" value={userDetails.password} onChange={updateUserDetails} />
            </Form.Group>

            <Row className="mb-3">
              <Form.Group as={Col} controlId="formGridCity">
                <Form.Label>Phone</Form.Label>
                <Form.Control type="tel" name="phone" required placeholder='Phone no' value={userDetails.phone} onChange={updateUserDetails} />
              </Form.Group>

              <Form.Group as={Col} controlId="formGridState">
                <Form.Label>Role</Form.Label>
                <Form.Select name="role" value={userDetails.role} required onChange={updateUserDetails}>
                  <option value="">Choose...</option>
                  <option value="SuperAdmin">SuperAdmin</option>
                  <option value="Vendor">Vendor</option>
                  <option value="Customer">Customer</option>
                </Form.Select>
              </Form.Group>
            </Row>

            <Form.Group className="mb-3" id="formGridCheckbox">
              <Form.Check type="checkbox" label="I Agree terms & conditions " required />
            </Form.Group>
            <p>
              Already Have An Account? <Link to="/login"><span style={{ textDecoration: "underline" }}>Login</span></Link>
            </p>
            <Button variant="primary" type="submit" onClick={updateUserDetails} >
              Submit
            </Button>
          </Form>
        </div>
      </Stack>
    </>
  )
}

export default register
