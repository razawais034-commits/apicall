const productContainer = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");

const loading = document.getElementById("loading");
const error = document.getElementById("error");
const pagination = document.getElementById("pagination");

const Api_URL = "https://fakestoreapi.noksha.dev/api/users";

let totalProduct = 0;
let user_per_page = 4;
let products = [];
let currentPage = 1;
let filterItems = [];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getProducts = async (page = 1) => {
  try {
    if (products.length === 0) {
      await delay(3000);

      const response = await fetch(Api_URL);

      if (!response.ok) {
        throw new Error("Api error");
      }

      const data = await response.json();
      console.log(data);

      if (!Array.isArray(data.data)) {
        throw new Error("Unexpected API response");
      }

      products = data.data;
      filterItems = products;
    }

    totalProduct = filterItems.length;
    const totalPage = Math.max(1, Math.ceil(totalProduct / user_per_page));
    currentPage = Math.min(Math.max(page, 1), totalPage);

    const startIndex = (currentPage - 1) * user_per_page;
    displayProducts(filterItems.slice(startIndex, startIndex + user_per_page));

    createPagination();
  } catch (err) {
    console.error(err);
    error.innerText = "Failed To Fetch Products!";
  } finally {
    loading.style.display = "none";
  }
};

getProducts();


function createPagination() {
  pagination.innerHTML = "";

  const totalPage = Math.ceil(totalProduct / user_per_page);

  const previousButton = document.createElement("button");

  previousButton.innerText = "Previous";

  previousButton.disabled = currentPage === 1;

  previousButton.addEventListener("click", function () {
    getProducts(currentPage - 1);
  });

  pagination.appendChild(previousButton);

  for (let page = 1; page <= totalPage; page++) {
    const button = document.createElement("button");

    button.textContent = page;
    button.disabled = page === currentPage;
    button.setAttribute("aria-current", page === currentPage ? "page" : "false");
    button.addEventListener("click", function () {
      getProducts(page);
    });

    pagination.appendChild(button);
  }

  const nextButton = document.createElement("button");

  nextButton.innerText = "Next";
  nextButton.disabled = currentPage === totalPage;
  nextButton.addEventListener("click", function () {
    getProducts(currentPage + 1);
  });

  pagination.appendChild(nextButton);
}

const displayProducts = async (data) => {
  productContainer.innerHTML = "";
  if (data.length == 0) {
    productContainer.innerHTML = `
    <div class="empty-state">
        <h2>No users found</h2>
        <br/>
        <p>
            We couldn't find any users matching
            <strong>"${searchInput.value}"</strong>
        </p>
        <br/>
        <span class="result-count">
            0 items found
        </span>
    </div>
`;
    return;
  }
  data.forEach((element) => {
    console.log(element);
    const card = document.createElement("div");
    card.classList.add("product");

    card.innerHTML = `
    <div class="product-image-section">
      <img
        class="user-avatar"
        src="https://i.pravatar.cc/300?img=${element._id}"
        alt="${element.name}"
        loading="lazy"
      >

        <span class="category">
        ${element.role}
        </span>
    </div>

    <div class="product-content">

        <div class="product-heading">
            <div>
                <h2>${element.name}</h2>
                <p class="brand">@${element.username}</p>
            </div>

            <div class="rating">
                ${element.status}
            </div>
        </div>

        <div class="product-price-row">
            <div class="price-area">
                <span class="price">${element.email}</span>
            </div>
        </div>

        <div class="product-details">

            <div class="detail-item">
                <span class="detail-label">Role</span>
                <span class="stock-value">
                  ${element.role}
                </span>
            </div>

            <div class="detail-item">
                <span class="detail-label">Phone</span>
                <span class="detail-value">
                  ${element.phone}
                </span>
            </div>

        </div>

        <div class="shipping">
            <span class="shipping-icon">↗</span>
            <span>${element.address.city} · ${element.company.name}</span>
        </div>

          <a class="add-to-cart" href="mailto:${element.email}" style="display:flex;align-items:center;justify-content:center;text-decoration:none;">
            Email User
          </a>

    </div>
`;

    productContainer.appendChild(card);
  });
};

searchInput.addEventListener("input", function () {
  const searchText = searchInput.value.toLowerCase().trim();
  console.log(products);

  filterItems = products.filter(function (element) {
    return (
      element.role.toLowerCase().startsWith(searchText) ||
      element.name.toLowerCase().startsWith(searchText) ||
      element.username.toLowerCase().startsWith(searchText) ||
      element.email.toLowerCase().startsWith(searchText)
    );
  });
  console.log(filterItems);
  totalProduct = filterItems.length;
  currentPage = 1;
  displayProducts(filterItems.slice(0, user_per_page));
  createPagination();
});
