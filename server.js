const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const ExcelJS = require("exceljs"); // Added for Excel export

const app = express();
const PORT = 3000;
const SECRET_KEY = "your-secret-key-change-this";

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// File paths
const usersFile = path.join(__dirname, "data", "users.json");
const dataFile = path.join(__dirname, "data", "materials.json");
const dataDir = path.join(__dirname, "data");

// Initialize data files
function initializeDataFiles() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(usersFile)) {
    const defaultUsers = [
      {
        id: 1,
        username: "admin",
        email: "admin@example.com",
        password: bcrypt.hashSync("admin123", 10),
        role: "admin",
        createdAt: new Date().toISOString(),
      },
    ];
    fs.writeFileSync(usersFile, JSON.stringify(defaultUsers, null, 2));
    console.log("✓ Created users.json with default admin account");
  }

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify([], null, 2));
    console.log("✓ Created materials.json");
  }
}

// Read users from file
function readUsers() {
  try {
    return JSON.parse(fs.readFileSync(usersFile, "utf8"));
  } catch (e) {
    return [];
  }
}

// Write users to file
function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// Read materials data
function readMaterials() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
  } catch (e) {
    return [];
  }
}

// Write materials data
function writeMaterials(materials) {
  fs.writeFileSync(dataFile, JSON.stringify(materials, null, 2));
}

// Generate JWT token
function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    SECRET_KEY,
    { expiresIn: "24h" },
  );
}

// Verify JWT token
function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET_KEY);
  } catch (e) {
    return null;
  }
}

// Middleware to check authentication
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token không tồn tại" });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res
      .status(401)
      .json({ error: "Token không hợp lệ hoặc đã hết hạn" });
  }

  req.user = decoded;
  next();
}

// Middleware to require admin role
function adminMiddleware(req, res, next) {
  console.log("🚀 ~ adminMiddleware ~ req.user.role:", req.user.role);
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Chỉ admin mới có quyền truy cập" });
  }
  next();
}

// ===== AUTH ROUTES =====

// Đăng ký tài khoản mới
app.post("/api/auth/register", (req, res) => {
  try {
    const { username, email, password, passwordConfirm } = req.body;

    // Validate input
    if (!username || !email || !password || !passwordConfirm) {
      return res.status(400).json({ error: "Vui lòng điền tất cả thông tin" });
    }

    if (password !== passwordConfirm) {
      return res.status(400).json({ error: "Mật khẩu không khớp" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    const users = readUsers();

    // Check if user already exists
    if (users.find((u) => u.username === username || u.email === email)) {
      return res
        .status(400)
        .json({ error: "Tên đăng nhập hoặc email đã tồn tại" });
    }

    // Create new user
    const newUser = {
      id: Math.max(...users.map((u) => u.id), 0) + 1,
      username,
      email,
      password: bcrypt.hashSync(password, 10),
      role: "user",
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeUsers(users);

    res.json({
      message: "✓ Đăng ký thành công",
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Đăng nhập
app.post("/api/auth/login", (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Vui lòng điền tên đăng nhập và mật khẩu" });
    }

    const users = readUsers();
    const user = users.find((u) => u.username === username);

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res
        .status(401)
        .json({ error: "Tên đăng nhập hoặc mật khẩu không chính xác" });
    }

    const token = generateToken(user);

    res.json({
      message: "✓ Đăng nhập thành công",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xác thực token
app.post("/api/auth/verify", authMiddleware, (req, res) => {
  res.json({
    message: "✓ Token hợp lệ",
    user: req.user,
  });
});

// ===== MATERIAL DATA ROUTES =====

// Thêm dữ liệu nguyên liệu
app.post("/api/materials", authMiddleware, (req, res) => {
  try {
    const {
      maCode,
      soLuongNhap,
      soLuongKiemTra,
      nhaCungCap,
      ngayNhap,
      ngayKiemTra,
      tiLeLoi,
    } = req.body;

    if (
      !maCode ||
      soLuongNhap === undefined ||
      soLuongKiemTra === undefined ||
      !nhaCungCap ||
      !ngayNhap ||
      !ngayKiemTra ||
      tiLeLoi === undefined
    ) {
      return res.status(400).json({ error: "Vui lòng điền tất cả thông tin" });
    }

    const materials = readMaterials();

    const newMaterial = {
      id: Math.max(...materials.map((m) => m.id), 0) + 1,
      maCode,
      soLuongNhap: parseFloat(soLuongNhap),
      soLuongKiemTra: parseFloat(soLuongKiemTra),
      nhaCungCap,
      ngayNhap,
      ngayKiemTra,
      tiLeLoi: parseFloat(tiLeLoi),
      userId: req.user.id,
      createdBy: req.user.username,
      createdAt: new Date().toISOString(),
    };

    materials.push(newMaterial);
    writeMaterials(materials);

    res.json({
      message: "✓ Thêm dữ liệu thành công",
      data: newMaterial,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy tất cả dữ liệu
app.get("/api/materials", authMiddleware, (req, res) => {
  try {
    const materials = readMaterials();
    let filteredMeterials;
    if (req.user.role !== "admin") {
      filteredMeterials = materials.filter(
        (material) => material.userId === req.user.id,
      );
    } else {
      filteredMeterials = materials;
    }
    res.json({
      data: filteredMeterials,
      total: filteredMeterials.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cập nhật dữ liệu
app.put("/api/materials/:id", authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const {
      maCode,
      soLuongNhap,
      soLuongKiemTra,
      nhaCungCap,
      ngayNhap,
      ngayKiemTra,
      tiLeLoi,
    } = req.body;

    const materials = readMaterials();
    const index = materials.findIndex((m) => m.id === parseInt(id));

    if (index === -1) {
      return res.status(404).json({ error: "Không tìm thấy dữ liệu" });
    }

    materials[index] = {
      ...materials[index],
      maCode,
      soLuongNhap: parseFloat(soLuongNhap),
      soLuongKiemTra: parseFloat(soLuongKiemTra),
      nhaCungCap,
      ngayNhap,
      ngayKiemTra,
      tiLeLoi: parseFloat(tiLeLoi),
      updatedAt: new Date().toISOString(),
    };

    writeMaterials(materials);

    res.json({
      message: "✓ Cập nhật dữ liệu thành công",
      data: materials[index],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xóa dữ liệu
app.delete(
  "/api/materials/:id",
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    try {
      const { id } = req.params;
      const materials = readMaterials();
      const filteredMaterials = materials.filter((m) => m.id !== parseInt(id));

      if (filteredMaterials.length === materials.length) {
        return res.status(404).json({ error: "Không tìm thấy dữ liệu" });
      }

      writeMaterials(filteredMaterials);

      res.json({
        message: "✓ Xóa dữ liệu thành công",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

// Xóa toan bo du lieu
app.delete("/api/materials", authMiddleware, adminMiddleware, (req, res) => {
  try {
    writeMaterials([]);

    res.json({
      message: "✓ Xóa dữ liệu thành công",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== USER MANAGEMENT (ADMIN ONLY) =====

// Lấy danh sách tất cả tài khoản (admin only)
app.get("/api/admin/users", authMiddleware, (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Chỉ admin mới có quyền truy cập" });
    }

    const users = readUsers();
    const safeUsers = users.map((u) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    }));

    res.json({
      data: safeUsers,
      total: safeUsers.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint phân tích dữ liệu (admin only)
app.get(
  "/api/admin/materials/analytics",
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    try {
      const materials = readMaterials();

      // Ví dụ phân tích: tổng số lượng nhập, tổng số lượng kiểm tra, tỉ lệ lỗi trung bình
      const totalNhap = materials.reduce(
        (sum, item) => sum + item.soLuongNhap,
        0,
      );
      const totalKiemTra = materials.reduce(
        (sum, item) => sum + item.soLuongKiemTra,
        0,
      );
      const averageTiLeLoi =
        materials.length > 0
          ? materials.reduce((sum, item) => sum + item.tiLeLoi, 0) /
            materials.length
          : 0;

      // Bạn có thể thêm nhiều phân tích khác tại đây

      res.json({
        totalMaterials: materials.length,
        totalSoLuongNhap: totalNhap,
        totalSoLuongKiemTra: totalKiemTra,
        averageTiLeLoi: averageTiLeLoi.toFixed(2), // Làm tròn 2 chữ số thập phân
        // ...thêm các trường phân tích khác
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

// Xóa tài khoản (admin only)
app.delete(
  "/api/admin/users/:id",
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res
          .status(403)
          .json({ error: "Chỉ admin mới có quyền truy cập" });
      }

      const userId = parseInt(req.params.id);

      if (userId === 1) {
        return res
          .status(400)
          .json({ error: "Không thể xóa tài khoản admin gốc" });
      }

      const users = readUsers();
      const filteredUsers = users.filter((u) => u.id !== userId);

      if (filteredUsers.length === users.length) {
        return res.status(404).json({ error: "Không tìm thấy tài khoản" });
      }

      writeUsers(filteredUsers);

      res.json({
        message: "✓ Xóa tài khoản thành công",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

// Reset password (admin only)
app.post("/api/admin/users/:id/reset-password", authMiddleware, (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Chỉ admin mới có quyền truy cập" });
    }

    const { newPassword } = req.body;
    const userId = parseInt(req.params.id);

    if (!newPassword || newPassword.length < 6) {
      return res
        .status(400)
        .json({ error: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    const users = readUsers();
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      return res.status(404).json({ error: "Không tìm thấy tài khoản" });
    }

    users[userIndex].password = bcrypt.hashSync(newPassword, 10);
    writeUsers(users);

    res.json({
      message: "✓ Đặt lại mật khẩu thành công",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xuất dữ liệu ra Excel (admin only)
app.get(
  "/api/admin/materials/export",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const materials = readMaterials();

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Material Data");

      // Define columns
      worksheet.columns = [
        { header: "ID", key: "id", width: 5 },
        { header: "Mã Code", key: "maCode", width: 15 },
        { header: "Số Lượng Nhập", key: "soLuongNhap", width: 15 },
        { header: "Số Lượng Kiểm Tra", key: "soLuongKiemTra", width: 20 },
        { header: "Nhà Cung Cấp", key: "nhaCungCap", width: 20 },
        { header: "Ngày Nhập", key: "ngayNhap", width: 15 },
        { header: "Ngày Kiểm Tra", key: "ngayKiemTra", width: 20 },
        { header: "Tỉ Lệ Lỗi", key: "tiLeLoi", width: 10 },
        { header: "Người Nhập", key: "createdBy", width: 15 },
        { header: "Ngày Tạo", key: "createdAt", width: 20 },
      ];

      // Add rows with data
      worksheet.addRows(materials);

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=" + "material_data.xlsx",
      );

      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

// ===== STATIC FILES =====
app.use(express.static(path.join(__dirname)));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "login.html"));
});

// ===== ERROR HANDLER =====
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Lỗi server" });
});

// Initialize and start server
initializeDataFiles();

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  📋 Material Checking Report System                        ║
║  ✓ Server đang chạy tại http://localhost:${PORT}              ║
║                                                            ║
║  👤 Admin Account:                                         ║
║     Username: admin                                        ║
║     Password: admin123                                     ║
║                                                            ║
║  📝 API Endpoints:                                         ║
║     POST   /api/auth/register   - Đăng ký tài khoản      ║
║     POST   /api/auth/login      - Đăng nhập              ║
║     POST   /api/auth/verify     - Xác thực token         ║
║     POST   /api/materials       - Thêm dữ liệu           ║
║     GET    /api/materials       - Lấy dữ liệu            ║
║     PUT    /api/materials/:id   - Cập nhật dữ liệu       ║
║     DELETE /api/materials/:id   - Xóa dữ liệu            ║
║     GET    /api/admin/users     - Danh sách tài khoản    ║
║     GET    /api/admin/materials/export - Xuất Excel         ║
║     GET    /api/admin/materials/analytics - Phân tích dữ liệu ║
║     DELETE /api/admin/users/:id - Xóa tài khoản          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
