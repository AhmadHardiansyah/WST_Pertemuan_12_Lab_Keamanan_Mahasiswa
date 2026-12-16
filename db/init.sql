CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  price INT NOT NULL
);
INSERT INTO products (name, price) VALUES
 ('Keyboard', 150000), ('Mouse', 75000), ('Lampu Meja', 90000);
