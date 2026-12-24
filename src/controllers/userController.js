import User from "../models/user.js";
import passwordService from "../services/passwordService.js";
import tokenService from "../services/tokenService.js";

class AuthController {
  async register(req, res) {
    try {
      const { firstName, lastName, email, password, avatar } = req.body;
      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ message: "Заполните все поля" });
      }
      const candidate = await User.findOne({ email });
      if (candidate) {
        return res.status(400).json({ message: "Email занят" });
      }
      const hashPassword = await passwordService.hashPassword(password);
      const user = await User.create({
        firstName,
        lastName,
        email,
        password: hashPassword,
        avatar,
        role: "user",
      });
      const token = tokenService.generateToken(user._id);
      res.status(200).json({
        token,
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Ошибка при регистрации" });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: "Email и пароль обязательны" });
      }
      const user = await User.findOne({ email }).select("+password");
      if (!user) {
        return res.status(400).json({ message: "Неверные данные" });
      }
      const ok = await passwordService.comparePassword(password, user.password);
      if (!ok) {
        return res.status(400).json({ message: "Неверные данные" });
      }
      const token = tokenService.generateToken(user._id);
      res.json({
        token,
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Ошибка при авторизации" });
    }
  }

  async getMe(req, res) {
    const { _id, firstName, lastName, email, avatar, role } = req.user;
    res.json({ id: _id, firstName, lastName, email, avatar, role });
  }

  async deleteUser(req, res) {
    try {
      const { id } = req.body;

      if (!id) {
        return res.status(400).json({ message: "Не передан ID пользователя" });
      }

      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({ message: "Некорректный ID пользователя" });
      }

      if (req.user._id.toString() === id) {
        return res.status(400).json({ message: "Нельзя удалить свой собственный аккаунт" });
      }

      const deletedUser = await User.findByIdAndDelete(id);

      if (!deletedUser) {
        return res.status(404).json({ message: "Пользователь не найден" });
      }

      res.status(200).json({ 
        message: "Пользователь успешно удален",
        deletedUserId: id 
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Ошибка при удалении пользователя" });
    }
  }

}

export default new AuthController();
