import {
  body,
  param,
  validationResult as baseValidationResult,
} from "express-validator";
import { prisma } from "../lib/prisma.js";

export const validationResult = baseValidationResult.withDefaults({
  formatter: (error) => ({ msg: error.msg }),
});

export const validateRegister = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username cannot be empty")
    .isLength({ max: 30 })
    .withMessage("Username must be at most 30 characters")
    .bail()
    .custom(async (value) => {
      const existingUser = await prisma.user.findUnique({
        where: {
          username: value,
        },
      });

      if (existingUser) {
        throw new Error("A user already exists with this username");
      }
      return true;
    }),
  body("password").notEmpty().withMessage("Password cannot be empty"),
  body("confirm").custom((value, { req }) => {
    if (!value) {
      throw new Error("Confirm password cannot be empty");
    }
    if (value !== req.body.password) {
      throw new Error("Passwords do not match");
    }
    return true;
  }),
  body("secret").optional().trim(),
];

export const validateLogin = [
  body("username").trim().notEmpty().withMessage("Username cannot be empty"),
  body("password").notEmpty().withMessage("Password cannot be empty"),
  body("requireRole").optional().trim(),
];

export const validatePost = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ max: 200 })
    .withMessage("Title must be at most 200 characters"),
  body("body")
    .trim()
    .notEmpty()
    .withMessage("Body cannot be empty")
    .isLength({ max: 20000 })
    .withMessage("Post must be at most 20000 characters"),
  body("state")
    .notEmpty()
    .withMessage("State cannot be empty")
    .isIn(["Draft", "Review", "Publish"])
    .withMessage("Invalid state value"),
];

export const validatePostId = [
  param("postId").isUUID().withMessage("Invalid post id"),
];

export const validateComment = [
  body("body")
    .trim()
    .notEmpty()
    .withMessage("Comment cannot be empty")
    .isLength({ max: 2000 })
    .withMessage("Comment must be at most 2000 characters")
    .bail(),
  body("review")
    .exists()
    .withMessage("Review is required")
    .bail()
    .isBoolean()
    .withMessage("Review must be true or false")
    .toBoolean(),
];

export const validateCommentId = [
  param("commentId").isUUID().withMessage("Invalid comment id"),
];
