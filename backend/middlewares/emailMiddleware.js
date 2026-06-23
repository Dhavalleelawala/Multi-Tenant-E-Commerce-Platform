import {body} from  "express-validator";
export const loginValidation = [
    body("email").isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 6 })
];

export const forgotPasswordValidation = [
    body("email")
        .isEmail()
        .normalizeEmail()
];