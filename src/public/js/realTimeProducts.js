const socket = io();

const productList = document.getElementById('productList');
const productForm = document.getElementById('productForm');
const deleteForm = document.getElementById('deleteForm');

socket.on('updateProducts', (products) => {
    productList.innerHTML = '';

    products.forEach(product => {
        const div = document.createElement('div');
        div.classList.add('product-card');
        div.innerHTML = `
            <h3>${product.title}</h3>
            <p><strong>ID:</strong> ${product._id}</p>
            <p><strong>Descripción:</strong> ${product.description}</p>
            <p><strong>Precio:</strong> $${product.price}</p>
            <p><strong>Categoría:</strong> ${product.category}</p>
            <p><strong>Código:</strong> ${product.code}</p>
            <p><strong>Stock:</strong> ${product.stock} unidades</p>
        `;
        productList.appendChild(div);
    });
});

productForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value;
    const description = document.getElementById('description').value;
    const price = parseFloat(document.getElementById('price').value);
    const code = document.getElementById('code').value;
    const stock = parseInt(document.getElementById('stock').value);
    const category = document.getElementById('category').value;

    const newProduct = { title, description, price, code, stock, category };

    socket.emit('createProduct', newProduct);

    productForm.reset();
});

deleteForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('deleteId').value;
    socket.emit('deleteProduct', id);

    deleteForm.reset();
});
