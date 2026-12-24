import fs from "fs";
import Car from "../models/car.js";
import fileService from "../services/fileService.js";

class CarController {
  async getAll(req, res) {
    try {
      const cars = await Car.find();
      res.json(cars);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при получении машин: " + err });
    }
  }
  
    async UpdateCategory(req, res) {
    try {
      const { name, description } = req.body;
      const category = await Category.findById(req.params.id);
      if (!category) {
        return res.status(404).json({ message: "Категория не найдена" });
      }

      if (name) {
        const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
        const existing = await Category.findOne({ slug, _id: { $ne: category._id } });
        if (existing) {
          return res.status(400).json({ message: "Такая категория уже существует" });
        }
        category.name = name;
        category.slug = slug;
      }
      if (description !== undefined) category.description = description;

      await category.save();
      res.json(category);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при обновлении категории: " + err });
    }
  }

  async DeleteCategory(req, res) {
    try {
      const category = await Category.findByIdAndDelete(req.params.id);
      if (!category) {
        return res.status(404).json({ message: "Категория не найдена" });
      }
      res.json({ message: "Категория удалена" });
    } catch (err) {
      res.status(500).json({ message: "Ошибка при удалении категории: " + err });
    }
  }
  
  async getOne(req, res) {
    try {
      const { id } = req.params;
      const car = await Car.findById(id);

      if (!car) {
        return res.status(404).json({ message: "Машина не найдена" });
      }

      res.json(car);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при получении машины: " + err });
    }
  }

  async createCar(req, res) {
    try {
      const {
        brand,
        model,
        year,
        mileage,
        price,
        description,
        categoryId,
      } = req.body;

      let imagesPath = [];
      if (req.files && req.files.images) {
        const files = Array.isArray(req.files.images)
          ? req.files.images
          : [req.files.images];

        for (const file of files) {
          const checkFile = await fileService.saveFile(file);
          imagesPath.push(checkFile);
        }
      }

      const newCar = await Car.create({
        userId: req.user.id,
        brand,
        model,
        year,
        mileage,
        price,
        description,
        categoryId,
        images: imagesPath,
      });

      res.status(201).json(newCar);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при добавлении машины: " + err });
    }
  }

  async updateCar(req, res) {
    try {
      const { id } = req.params;
      const {
        brand,
        model,
        year,
        mileage,
        price,
        description,
        categoryId,
      } = req.body;

      const car = await Car.findById(id);

      if (!car) {
        return res.status(404).json({ message: "Машина не найдена" });
      }

      if (
        car.userId &&
        car.userId.toString() !== req.user.id &&
        req.user.role !== "admin"
      ) {
        return res.status(403).json({ message: "Нет доступа" });
      }

      car.brand = brand || car.brand;
      car.model = model || car.model;
      car.year = year ?? car.year;
      car.mileage = mileage ?? car.mileage;
      car.price = price ?? car.price;
      car.description = description || car.description;
      car.categoryId = categoryId || car.categoryId;

      if (req.files && req.files.images) {
        const files = Array.isArray(req.files.images)
          ? req.files.images
          : [req.files.images];

        let imagesPath = [];

        for (const file of files) {
          let checkFile = await fileService.saveFile(file);
          imagesPath.push(checkFile);
        }

        car.images = imagesPath;
      }

      await car.save();

      res.json(car);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при обновлении машины: " + err });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;
      const car = await Car.findById(id);

      if (!car) {
        return res.status(404).json({ message: "Машина не найдена" });
      }

      if (
        car.userId &&
        car.userId.toString() !== req.user.id &&
        req.user.role !== "admin"
      ) {
        return res.status(403).json({ message: "Нет доступа" });
      }

      if (Array.isArray(car.images)) {
        for (const image of car.images) {
          if (fs.existsSync(image)) {
            fs.unlinkSync(image);
          }
        }
      }

      await Car.findByIdAndDelete(id);

      res.json({ message: "Машина удалена" });
    } catch (err) {
      res.status(500).json({ message: "Ошибка при удалении машины: " + err });
    }
  }
}

export default new CarController();
