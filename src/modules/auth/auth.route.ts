import { Router } from "express"
import { AuthController } from "./auth.controller"
import { AuthValidation } from "./auth.validation"

const router = Router()

router.post("/signup", AuthValidation.validateSignup, AuthController.signup)
router.post("/login", AuthValidation.validateLogin, AuthController.login)

export const AuthRoutes = router;