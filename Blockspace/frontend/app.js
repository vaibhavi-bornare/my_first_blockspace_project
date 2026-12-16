// ======================================
// BACKEND API URL
// ======================================

const API_BASE_URL = "https://myfirstblockspaceproject-production.up.railway.app";


// ======================================
// LOCAL STORAGE FUNCTIONS
// ======================================

function getPosts() {
    return JSON.parse(localStorage.getItem("blogspace_posts")) || [];
}

function savePosts(posts) {
    localStorage.setItem("blogspace_posts", JSON.stringify(posts));
}

function currentUser() {
    return JSON.parse(localStorage.getItem("blogspace_user"));
}

function getToken() {
    return localStorage.getItem("token");
}


// ======================================
// CREATE AND EDIT BLOG
// ======================================

function initEditor() {

    const form = document.getElementById("postForm");

    if (!form) return;

    const editId = localStorage.getItem("blogspace_edit_id");
    const posts = getPosts();
    const existing = posts.find(p => String(p.id) === editId);

    const user = currentUser();
    const token = getToken();

    if (existing) {

        document.getElementById("editorHeading").textContent = "Edit your story";
        document.getElementById("postTitle").value = existing.title;
        document.getElementById("postExcerpt").value = existing.excerpt;
        document.getElementById("postCategory").value = existing.category;
        document.getElementById("postContent").value = existing.content;

    }

    const content = document.getElementById("postContent");
    const preview = document.getElementById("wordPreview");

    function words() {

        if (preview && content) {
            preview.textContent =
                (content.value.trim().match(/\S+/g) || []).length + " words";
        }

    }

    if (content) {
        content.addEventListener("input", words);
        words();
    }


    // FORM SUBMIT

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const msg = form.querySelector(".form-message");

        if (!user || !token) {

            if (msg) msg.textContent = "Please login before publishing.";

            setTimeout(() => {
                location.href = "login.html";
            }, 900);

            return;
        }

        const title = document.getElementById("postTitle").value.trim();
        const excerpt = document.getElementById("postExcerpt").value.trim();
        const category = document.getElementById("postCategory").value;
        const body = content.value.trim();

        if (body.split(/\s+/).length < 4) {

            if (msg) msg.textContent = "Please add a little more to your story.";

            return;
        }


        // UPDATE BLOG

        if (existing) {

            try {

                const response = await fetch(
                    `${API_BASE_URL}/api/blogs/${existing.id}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },

                        body: JSON.stringify({
                            title,
                            excerpt,
                            category,
                            content: body
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    if (msg) msg.textContent = data.message;
                    return;
                }

                if (msg) msg.textContent = data.message;

                localStorage.removeItem("blogspace_edit_id");

                setTimeout(() => {
                    location.href = "dashboard.html";
                }, 1000);

            } catch (error) {

                if (msg) msg.textContent = "Backend connection failed!";

                console.log("Update Error:", error);

            }

            return;
        }


        // CREATE BLOG

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/blogs`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        title,
                        excerpt,
                        category,
                        content: body,
                        author: user.name
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                if (msg) msg.textContent = data.message;
                return;
            }

            if (msg) msg.textContent = data.message;

            form.reset();

            localStorage.removeItem("blogspace_edit_id");

            setTimeout(() => {
                location.href = "dashboard.html";
            }, 1000);

        } catch (error) {

            if (msg) msg.textContent = "Backend connection failed!";

            console.log("Create Error:", error);

        }

    });

}


// ======================================
// REGISTRATION API
// ======================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const name = registerForm.querySelector('[name="name"]').value.trim();
        const email = registerForm.querySelector('[name="email"]').value.trim();
        const password = registerForm.querySelector('[name="password"]').value;

        const msg = registerForm.querySelector(".form-message");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                if (msg) msg.textContent = data.message || "Registration failed!";
                return;
            }

            if (msg) msg.textContent = "Registration successful!";

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {

            if (msg) msg.textContent = "Backend connection failed!";

            console.log("Registration Error:", error);

        }

    });

}


// ======================================
// LOGIN API
// ======================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = loginForm.querySelector('[name="email"]').value.trim();
        const password = loginForm.querySelector('[name="password"]').value;

        const msg = loginForm.querySelector(".form-message");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                if (msg) msg.textContent = data.message || "Login failed!";
                return;
            }

            localStorage.setItem(
                "blogspace_user",
                JSON.stringify(data.user)
            );

            localStorage.setItem("token", data.token);

            if (msg) msg.textContent = "Login successful!";

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1000);

        } catch (error) {

            if (msg) msg.textContent = "Backend connection failed!";

            console.log("Login Error:", error);

        }

    });

}


// ======================================
// INITIALIZE EDITOR
// ======================================

initEditor();


// ======================================
// DASHBOARD
// ======================================

async function initDashboard() {

    const dashboardPosts = document.getElementById("dashboardPosts");

    if (!dashboardPosts) return;

    const user = currentUser();
    const token = getToken();

    if (!user || !token) {
        window.location.href = "login.html";
        return;
    }

    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    let myBlogs = [];

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/my-blogs`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            dashboardPosts.textContent = data.message || "Failed to load blogs.";
            return;
        }

        myBlogs = data;

        savePosts(myBlogs);


        // USER NAME

        const userName = document.getElementById("userName");

        if (userName) {
            userName.textContent = user.name;
        }


        // POST COUNT

        const postCount = document.getElementById("postCount");

        if (postCount) {
            postCount.textContent = myBlogs.length;
        }


        // WORD COUNT

        let totalWords = 0;

        myBlogs.forEach(blog => {
            totalWords += (blog.content || "")
                .trim()
                .split(/\s+/)
                .filter(Boolean).length;
        });

        const wordCount = document.getElementById("wordCount");

        if (wordCount) {
            wordCount.textContent = totalWords;
        }


        // CATEGORY FILTER

        if (categoryFilter) {

            const categories = [...new Set(
                myBlogs.map(blog => blog.category).filter(Boolean)
            )];

            categoryFilter.innerHTML =
                '<option value="all">All Categories</option>';

            categories.forEach(cat => {

                const option = document.createElement("option");

                option.value = cat;
                option.textContent = cat;

                categoryFilter.appendChild(option);

            });

        }


        // DISPLAY BLOGS

        function displayBlogs(blogs) {

            dashboardPosts.innerHTML = "";

            if (blogs.length === 0) {
                dashboardPosts.textContent = "No blogs found.";
                return;
            }

            blogs.forEach(blog => {

                const card = document.createElement("div");

                card.className = "dashboard-post-card";

                const title = document.createElement("h3");

                title.textContent = blog.title;
                title.style.cursor = "pointer";

                title.addEventListener("click", () => {
                    window.location.href = `blog-details.html?id=${blog.id}`;
                });


                const excerpt = document.createElement("p");

                excerpt.textContent = blog.excerpt || "";


                const category = document.createElement("span");

                category.textContent = blog.category || "General";


                // EDIT BUTTON

                const editBtn = document.createElement("button");

                editBtn.textContent = "Edit";

                editBtn.addEventListener("click", () => {

                    localStorage.setItem(
                        "blogspace_edit_id",
                        String(blog.id)
                    );

                    window.location.href = "create.html";

                });


                // DELETE BUTTON

                const deleteBtn = document.createElement("button");

                deleteBtn.textContent = "Delete";

                deleteBtn.addEventListener("click", async () => {

                    const confirmDelete = confirm(
                        "Are you sure you want to delete this blog?"
                    );

                    if (!confirmDelete) return;

                    try {

                        const deleteResponse = await fetch(
                            `${API_BASE_URL}/api/blogs/${blog.id}`,
                            {
                                method: "DELETE",

                                headers: {
                                    "Authorization": `Bearer ${token}`
                                }
                            }
                        );

                        const deleteData = await deleteResponse.json();

                        if (!deleteResponse.ok) {
                            alert(deleteData.message);
                            return;
                        }

                        alert("Blog deleted successfully!");

                        initDashboard();

                    } catch (error) {

                        console.log("Delete Error:", error);

                        alert("Backend connection failed!");

                    }

                });


                card.append(
                    title,
                    excerpt,
                    category,
                    editBtn,
                    deleteBtn
                );

                dashboardPosts.appendChild(card);

            });

        }


        // SEARCH AND FILTER

        function filterBlogs() {

            const searchText = searchInput
                ? searchInput.value.toLowerCase().trim()
                : "";

            const selectedCategory = categoryFilter
                ? categoryFilter.value
                : "all";

            const filteredBlogs = myBlogs.filter(blog => {

                const matchesSearch =
                    (blog.title || "").toLowerCase().includes(searchText) ||
                    (blog.excerpt || "").toLowerCase().includes(searchText) ||
                    (blog.content || "").toLowerCase().includes(searchText);

                const matchesCategory =
                    selectedCategory === "all" ||
                    blog.category === selectedCategory;

                return matchesSearch && matchesCategory;

            });

            displayBlogs(filteredBlogs);

        }


        if (searchInput) {
            searchInput.addEventListener("input", filterBlogs);
        }

        if (categoryFilter) {
            categoryFilter.addEventListener("change", filterBlogs);
        }

        displayBlogs(myBlogs);

    } catch (error) {

        console.log("Dashboard Error:", error);

        dashboardPosts.textContent = "Backend connection failed!";

    }

}


// ======================================
// INITIALIZE DASHBOARD
// ======================================

initDashboard();


// ======================================
// BLOG DETAILS
// ======================================

async function initBlogDetails() {

    const blogDetails = document.getElementById("blogDetails");

    if (!blogDetails) return;

    const params = new URLSearchParams(window.location.search);

    const blogId = params.get("id");

    if (!blogId || !/^\d+$/.test(blogId)) {
        blogDetails.textContent = "Invalid Blog ID!";
        return;
    }

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/blogs/${blogId}`
        );

        const data = await response.json();

        if (!response.ok) {
            blogDetails.textContent = data.message || "Blog not found!";
            return;
        }

        const blog = data;


        const title = document.createElement("h1");

        title.textContent = blog.title;


        const category = document.createElement("span");

        category.className = "blog-category-badge";
        category.textContent = blog.category || "General";


        const infoBox = document.createElement("div");

        infoBox.className = "blog-info-box";


        const author = document.createElement("span");

        author.textContent = "✍️ Written by: ";

        const authorName = document.createElement("strong");

        authorName.textContent = blog.author || "Unknown Author";

        author.appendChild(authorName);


        const date = document.createElement("span");

        date.textContent = "📅 Published on: ";

        const publishDate = document.createElement("strong");

        publishDate.textContent = blog.created_at
            ? new Date(blog.created_at).toLocaleDateString("en-IN")
            : "Date unavailable";

        date.appendChild(publishDate);


        infoBox.append(author, date);


        const excerpt = document.createElement("h3");

        excerpt.textContent = blog.excerpt || "";


        const content = document.createElement("p");

        content.className = "blog-full-content";
        content.textContent = blog.content || "";


        blogDetails.innerHTML = "";

        blogDetails.append(
            category,
            title,
            infoBox,
            excerpt,
            content
        );

    } catch (error) {

        console.log("Blog Details Error:", error);

        blogDetails.textContent = "Backend connection failed!";

    }

}


// ======================================
// INITIALIZE BLOG DETAILS
// ======================================

initBlogDetails();


// ======================================
// LOGOUT
// ======================================

function logout() {

    localStorage.removeItem("blogspace_user");
    localStorage.removeItem("token");
    localStorage.removeItem("blogspace_posts");
    localStorage.removeItem("blogspace_edit_id");

    window.location.href = "login.html";

}


// ======================================
// HOME PAGE - LOAD LATEST BLOGS
// ======================================

let allBlogs = [];

async function initHomePosts() {

    const homePosts = document.getElementById("homePosts");

    const homeSearch = document.getElementById("homeSearch");

    const homeCategory = document.getElementById("homeCategory");

    if (!homePosts || !homeSearch || !homeCategory) return;

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/blogs`
        );

        const blogs = await response.json();

        if (!response.ok) {
            throw new Error("Failed to load blogs");
        }

        allBlogs = Array.isArray(blogs) ? blogs : [];

        loadHomeCategories();

        displayHomeBlogs(allBlogs);

    } catch (error) {

        console.log("Home Page Error:", error);

        homePosts.textContent = "Backend connection failed.";

    }

}


// ======================================
// HOME PAGE - LOAD CATEGORIES
// ======================================

function loadHomeCategories() {

    const homeCategory = document.getElementById("homeCategory");

    if (!homeCategory) return;

    const categories = [...new Set(
        allBlogs
            .map(blog => blog.category)
            .filter(Boolean)
    )];

    homeCategory.innerHTML =
        '<option value="all">All Categories</option>';

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        homeCategory.appendChild(option);

    });

}


// ======================================
// HOME PAGE - DISPLAY BLOGS
// ======================================

function displayHomeBlogs(blogs) {

    const homePosts = document.getElementById("homePosts");

    if (!homePosts) return;

    homePosts.innerHTML = "";

    if (blogs.length === 0) {

        homePosts.innerHTML = `
            <div class="empty-state">
                <h3>No Blogs Found</h3>
                <p>Try another search or category.</p>
            </div>
        `;

        return;
    }

    blogs.forEach(blog => {

        const card = document.createElement("div");

        card.className = "post-card";


        const category = document.createElement("span");

        category.className = "post-category";
        category.textContent = blog.category || "General";


        const title = document.createElement("h3");

        title.textContent = blog.title;


        const excerpt = document.createElement("p");

        excerpt.textContent = blog.excerpt || "";


        const meta = document.createElement("div");

        meta.className = "post-meta";

        const date = blog.created_at
            ? new Date(blog.created_at).toLocaleDateString()
            : "";

        meta.textContent =
            "By " + (blog.author || "Unknown") + " | " + date;


        card.append(
            category,
            title,
            excerpt,
            meta
        );


        card.style.cursor = "pointer";

        card.addEventListener("click", () => {

            window.location.href =
                `blog-details.html?id=${blog.id}`;

        });

        homePosts.appendChild(card);

    });

}


// ======================================
// HOME PAGE - SEARCH AND FILTER
// ======================================

function filterHomeBlogs() {

    const homeSearch = document.getElementById("homeSearch");

    const homeCategory = document.getElementById("homeCategory");

    if (!homeSearch || !homeCategory) return;

    const searchText = homeSearch.value.toLowerCase().trim();

    const selectedCategory = homeCategory.value;

    const filteredBlogs = allBlogs.filter(blog => {

        const title = (blog.title || "").toLowerCase();

        const excerpt = (blog.excerpt || "").toLowerCase();

        const category = (blog.category || "").toLowerCase();

        const author = (blog.author || "").toLowerCase();

        const matchesSearch =
            title.includes(searchText) ||
            excerpt.includes(searchText) ||
            category.includes(searchText) ||
            author.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            blog.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    displayHomeBlogs(filteredBlogs);

}


// ======================================
// HOME PAGE EVENT LISTENERS
// ======================================

const homeSearch = document.getElementById("homeSearch");

const homeCategory = document.getElementById("homeCategory");

if (homeSearch) {
    homeSearch.addEventListener("input", filterHomeBlogs);
}

if (homeCategory) {
    homeCategory.addEventListener("change", filterHomeBlogs);
}


// ======================================
// INITIALIZE HOME PAGE
// ======================================

initHomePosts();