const http = require("http");
const fs = require("fs");

const PORT = 3000;
const FILE = "books.json"; 

// Read books
function readData() {
  try {
    const data = fs.readFileSync(FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Save books
function writeData(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// Create server
const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");

  // GET all books
  if (req.method === "GET" && req.url === "/books") {
    const books = readData();
    res.end(JSON.stringify(books));
  }

  // GET book by ID
  else if (req.method === "GET" && req.url.startsWith("/books/")) {
    const id = Number(req.url.split("/")[2]);
    const books = readData();
    const book = books.find(b => b.id === id);

    if (book) {
      res.end(JSON.stringify(book));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ message: "Book not found" }));
    }
  }

  // POST add book
  else if (req.method === "POST" && req.url === "/books") {
    let body = "";
    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const books = readData();
      const newBook = JSON.parse(body);
      
      // Auto-increment ID
      newBook.id = books.length > 0 ? books[books.length - 1].id + 1 : 1;
      
      books.push(newBook);
      writeData(books);
      
      res.statusCode = 201;
      res.end(JSON.stringify({ message: "Book added", book: newBook }));
    });
  }

  // PUT update book
  else if (req.method === "PUT" && req.url.startsWith("/books/")) {
    const id = Number(req.url.split("/")[2]);
    let body = "";
    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const books = readData();
      const index = books.findIndex(b => b.id === id);

      if (index === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "Book not found" }));
      }

      const updatedBook = JSON.parse(body);
      updatedBook.id = id;
      books[index] = updatedBook;
      writeData(books);

      res.end(JSON.stringify({ message: "Book updated", book: updatedBook }));
    });
  }

  // DELETE book
  else if (req.method === "DELETE" && req.url.startsWith("/books/")) {
    const id = Number(req.url.split("/")[2]);
    const books = readData();
    const newBooks = books.filter(book => book.id !== id);

    if (books.length === newBooks.length) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "Book not found" }));
    }

    writeData(newBooks);
    res.end(JSON.stringify({ message: "Book deleted" }));
  }

  // Wrong route
  else {
    res.statusCode = 404;
    res.end(JSON.stringify({ message: "Invalid route" }));
  }
});

server.listen(PORT, () => {
  console.log(Server running on port ${PORT});
});