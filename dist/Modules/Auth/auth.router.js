import { Router } from "express";
const router = Router();
router.get('/', (_req, res) => {
    res.json({ message: 'Auth router is working' });
});
export default router;
