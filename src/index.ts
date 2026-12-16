import { SQL } from "bun";
import { validateProductName, validatePrice } from "./validation";

const db = new SQL({
  adapter: "mysql",
  hostname: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? "3306"),
  database: process.env.DB_NAME ?? "mini_products",
  username: process.env.DB_USER ?? "student_app",
  password: process.env.DB_PASSWORD ?? "",
  allowPublicKeyRetrieval: true,
});

const html = await Bun.file("public/index.html").text();

Bun.serve({
  hostname: "0.0.0.0",
  port: 3000,
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/") {
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }
    if (url.pathname === "/health") return Response.json({ status: "ok" });
    try {
      if (url.pathname === "/products" && request.method === "GET") {
        const rows = await db`SELECT id, name, price FROM products ORDER BY id`;
        return Response.json(rows);
      }
      if (url.pathname === "/products" && request.method === "POST") {
        const input = await request.json().catch(() => null);
        const name = validateProductName(input?.name);
        const price = validatePrice(input?.price);
        if (name === null || price === null) {
          return Response.json({ error: "Data produk tidak valid" }, { status: 400 });
        }
        // Parameterized query: nilai dipisahkan dari struktur SQL.
        await db`INSERT INTO products (name, price) VALUES (${name}, ${price})`;
        return Response.json({ message: "Produk ditambah" }, { status: 201 });
      }
      return Response.json({ error: "Alamat tidak ditemukan" }, { status: 404 });
    } catch (error) {
      console.error("Gagal memproses permintaan:", error);
      return Response.json({ error: "Kesalahan server" }, { status: 500 });
    }
  },
});
console.log("Mini Product Service berjalan di http://localhost:3000");
