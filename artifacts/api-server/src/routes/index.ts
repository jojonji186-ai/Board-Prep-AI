import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import flashcardsRouter from "./flashcards";
import questionsRouter from "./questions";
import progressRouter from "./progress";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(flashcardsRouter);
router.use(questionsRouter);
router.use(progressRouter);

export default router;
