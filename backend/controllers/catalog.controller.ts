import { Request, Response } from 'express';
import CatalogService from '../services/catalog.service';

export const getAllCatalogs = async (req: Request, res: Response) => {
  try {
    const catalogs = await CatalogService.getAllCatalogs((req as any).user?.tenantId);
    res.json(catalogs);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getCatalogById = async (req: Request, res: Response) => {
  try {
    const catalog = await CatalogService.getCatalogById(req.params.id);
    if (!catalog) return res.status(404).json({ message: 'Catalog item not found' });
    res.json(catalog);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCatalog = async (req: Request, res: Response) => {
  try {
    const catalog = await CatalogService.updateCatalog(req.params.id, req.body);
    res.json(catalog);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const createCatalog = async (req: Request, res: Response) => {
  try {
    const catalog = await CatalogService.createCatalog({ ...req.body, tenantId: (req as any).user?.tenantId });
    res.status(201).json(catalog);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
