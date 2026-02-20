import { Router } from "express";
import { DATA } from "../data.js";

const router = Router();

router.get("/", (_req, res) => {
    res.json(DATA);
});

export default router;
