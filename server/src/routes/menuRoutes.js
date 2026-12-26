import { Router } from 'express';
import { listMenu, getItem } from '../controllers/menuController.js';

const router = Router();

router.get('/', listMenu);
router.get('/:id', getItem);

export default router;
