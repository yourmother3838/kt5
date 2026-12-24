import Category from "../models/category.js";

class CategoryController {
  async CreateCategory(req, res) {
    try {
      const { name, description } = req.body;
      if (!name) {
        return res.status(400).json({ message: "Название категории обязательно" });
      }

      const existing = await Category.findOne({ name: name.trim() });
      if (existing) {
        return res.status(400).json({ message: "Такая категория уже существует" });
      }

      const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
      const category = await Category.create({ name, slug, description });
      res.status(201).json(category);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при создании категории: " + err });
    }
  }

  async GetAll(req, res) {
    try {
      const categories = await Category.find();
      res.status(200).json(categories);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при получении категории: " + err });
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
}

export default new CategoryController();