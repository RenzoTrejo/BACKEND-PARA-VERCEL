import { Router } from "express";
import {
  getListings,
  createListing,
  updateEstado,
  deleteListing,
  upload,
  uploadPhotos,
  setPrincipal,
  deletePhoto,
} from "../controllers/ListingsController.js";

const router = Router();

router.get("/", getListings);
router.post("/", createListing);
router.delete("/photos/:photoId", deletePhoto);
router.post("/:id/photos", upload.array("fotos", 6), uploadPhotos);
router.patch("/:id/photos/:photoId/principal", setPrincipal);
router.patch("/:id/estado", updateEstado);
router.delete("/:id", deleteListing);

export default router;