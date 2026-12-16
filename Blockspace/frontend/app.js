// ======================================
// BACKEND API URL
// ======================================

const API_BASE_URL = "https://myfirstblockspaceproject-production.up.railway.app";


// ======================================
// GET POSTS FROM LOCAL STORAGE
// ======================================

function getPosts() {
    return JSON.parse(localStorage.getItem("blogspace_posts")) || [];
}


// ======================================
// SAVE POSTS IN LOCAL STORAGE
// ======================================

function savePosts(posts) {
    localStorage.setItem("blogspace_posts", JSON.stringify(posts));
}


// ======================================
// GET CURRENT USER
// ======================================

function currentUser() {
    return JSON.parse(localStorage.getItem("blogspace_user"));
}


// ======================================
// GET JWT TOKEN
// ======================================

function getToken() {
    return localStorage.getItem("token");
}


// ======================================
// CREATE AND EDIT BLOG
// ======================================

function initEditor() {

    let form = document.getElementById("postForm");

    if (!form) return;

    let editId = localStorage.getItem("blogspace_edit_id");
    let posts = getPosts();

    let existing = posts.find(p => String(p.id) === editId);

    let user = currentUser();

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

        preview.textContent =
            (content.value.trim().match(/\S+/g) || []).length + " words";

    }

    content.addEventListener("input", words);

    words();


    // FORM SUBMIT

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const msg = form.querySelector(".form-message");

        if (!user || !token) {

            msg.textContent = "Please login before publishing.";

            setTimeout(() => {
                location.href = "login.html";
            }, 900);

            return;
        }

        let title = document.getElementById("postTitle").value.trim();

        let excerpt = document.getElementById("postExcerpt").value.trim();

        let category = document.getElementById("postCategory").value;

        let body = content.value.trim();


        if (body.split(/\s+/).length < 4) {

            msg.textContent = "Please add a little more to your story.";

            return;
        }


        // EDIT EXISTING BLOG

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

                    msg.textContent = data.message;

                    return;
                }

                msg.textContent = data.message;

                localStorage.removeItem("blogspace_edit_id");

                setTimeout(() => {

                    location.href = "dashboard.html";

                }, 1000);

            } catch (error) {

                msg.textContent = "Backend connection failed!";

                console.log("Update Error:", error);

            }

            return;
        }


        // CREATE BLOG API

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

                msg.textContent = data.message;

                return;
            }

            msg.textContent = data.message;

            form.reset();

            localStorage.removeItem("blogspace_edit_id");

            setTimeout(() => {

                location.href = "dashboard.html";

            }, 1000);

        } catch (error) {

            msg.textContent = "Backend connection failed!";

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

                msg.textContent = data.message || "Registration failed!";

                return;
            }

            msg.textContent = "Registration successful!";

            registerForm.reset();

            setTimeout(() => {

                window.location.href = "login.html";

            }, 1500);

        } catch (error) {

            msg.textContent = "Backend connection failed!";

            console.log(error);

        }

    });

}


// ======================================
// USER LOGIN WITH JWT AUTHENTICATION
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

                msg.textContent = data.message || "Login failed!";

                return;
            }


            // STORE USER DATA

            localStorage.setItem(
                "blogspace_user",
                JSON.stringify(data.user)
            );


            // STORE JWT TOKEN

            localStorage.setItem("token", data.token);


            msg.textContent = "Login successful!";


            setTimeout(() => {

                window.location.href = "dashboard.html";

            }, 1000);

        } catch (error) {

            msg.textContent = "Backend connection failed!";

            console.log(error);

        }

    });

}


// ======================================
// INITIALIZE BLOG EDITOR
// ======================================

initEditor();


// ======================================
// INITIALIZE DASHBOARD
// ======================================

async function initDashboard() {

    const dashboardPosts = document.getElementById("dashboardPosts");

    if (!dashboardPosts) return;

    const user = currentUser();

    const token = getToken();


    // CHECK LOGIN

    if (!user || !token) {

        window.location.href = "login.html";

        return;
    }


    const searchInput = document.getElementById("searchInput");

    const categoryFilter = document.getElementById("categoryFilter");

    let myBlogs = [];


    try {

        // FETCH LOGGED-IN USER BLOGS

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


        // BACKEND RETURNS ARRAY

        myBlogs = data;


        // SAVE BLOGS IN LOCAL STORAGE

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

            totalWords += (blog.content || "").trim().split(/\s+/).filter(Boolean).length;

        });

        const wordCount = document.getElementById("wordCount");

        if (wordCount) {
            wordCount.textContent = totalWords;
        }


        // DYNAMIC CATEGORY OPTIONS

        if (categoryFilter) {

            const categories = [...new Set(
                myBlogs.map(blog => blog.category)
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


        // DISPLAY BLOGS FUNCTION

        function displayBlogs(blogs) {

            dashboardPosts.innerHTML = "";

            if (blogs.length === 0) {

                dashboardPosts.textContent = "No blogs found.";

                return;
            }

            blogs.forEach(blog => {

                const card = document.createElement("div");

                card.className = "dashboard-post-card";


                // BLOG TITLE

                const title = document.createElement("h3");

                title.textContent = blog.title;

                title.style.cursor = "pointer";

                title.addEventListener("click", () => {

                    window.location.href =
                        `blog-details.html?id=${blog.id}`;

                });


                // BLOG EXCERPT

                const excerpt = document.createElement("p");

                excerpt.textContent = blog.excerpt;


                // BLOG CATEGORY

                const category = document.createElement("span");

                category.textContent = blog.category;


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


                // APPEND ELEMENTS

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


        // SEARCH AND CATEGORY FILTER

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


        // SEARCH EVENT

        if (searchInput) {

            searchInput.addEventListener("input", filterBlogs);

        }


        // CATEGORY FILTER EVENT

        if (categoryFilter) {

            categoryFilter.addEventListener("change", filterBlogs);

        }


        // DISPLAY ALL BLOGS INITIALLY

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
// GET SINGLE BLOG DETAILS
// ======================================

async function initBlogDetails() {

    const blogDetails = document.getElementById("blogDetails");

    if (!blogDetails) return;


    // GET BLOG ID FROM URL

    const params = new URLSearchParams(window.location.search);

    const blogId = params.get("id");


    if (!blogId || !/^\d+$/.test(blogId)) {

        blogDetails.textContent = "Invalid Blog ID!";

        return;
    }


    try {

        // FETCH SINGLE BLOG FROM BACKEND

        const response = await fetch(
            `${API_BASE_URL}/api/blogs/${blogId}`
        );

        const data = await response.json();

        if (!response.ok) {

            blogDetails.textContent = data.message || "Blog not found!";

            return;
        }


        // BACKEND RETURNS SINGLE OBJECT

        const blog = data;


        // BLOG TITLE

        const title = document.createElement("h1");

        title.textContent = blog.title;


        // BLOG CATEGORY

        const category = document.createElement("span");

        category.className = "blog-category-badge";

        category.textContent = blog.category;


        // BLOG INFORMATION BOX

        const infoBox = document.createElement("div");

        infoBox.className = "blog-info-box";


        // BLOG AUTHOR

        const author = document.createElement("span");

        author.textContent = "✍️ Written by: ";

        const authorName = document.createElement("strong");

        authorName.textContent = blog.author || "Unknown Author";

        author.appendChild(authorName);


        // PUBLISHED DATE

        const date = document.createElement("span");

        date.textContent = "📅 Published on: ";

        const publishDate = document.createElement("strong");

        publishDate.textContent = blog.created_at
            ? new Date(blog.created_at).toLocaleDateString("en-IN")
            : "Date unavailable";

        date.appendChild(publishDate);


        // ADD AUTHOR AND DATE

        infoBox.append(author, date);


        // BLOG EXCERPT

        const excerpt = document.createElement("h3");

        excerpt.textContent = blog.excerpt || "";


        // BLOG CONTENT

        const content = document.createElement("p");

        content.className = "blog-full-content";

        content.textContent = blog.content || "";


        // DISPLAY BLOG DETAILS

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
// INITIALIZE BLOG DETAILS PAGE
// ======================================

initBlogDetails();


// ======================================
// LOGOUT FUNCTION
// ======================================

function logout() {

    localStorage.removeItem("blogspace_user");

    localStorage.removeItem("token");

    localStorage.removeItem("blogspace_posts");

    localStorage.removeItem("blogspace_edit_id");

    window.location.href = "login.html";

}
// ======================================
// LOAD LATEST BLOGS ON HOME PAGE
// ======================================

async function initHome() {

    const latestBlogs = document.getElementById("latestBlogs");

    if (!latestBlogs) return;

    try {

        const response = await fetch(`${API_BASE_URL}/api/blogs`);

        const blogs = await response.json();

        if (!response.ok) {
            throw new Error("Failed to load blogs");
        }

        latestBlogs.innerHTML = "";

        if (blogs.length === 0) {
            latestBlogs.textContent = "No blogs available yet.";
            return;
        }

        blogs.forEach(blog => {

            const card = document.createElement("div");

            card.className = "blog-card";

            const title = document.createElement("h3");
            title.textContent = blog.title;

            const excerpt = document.createElement("p");
            excerpt.textContent = blog.excerpt || "";

            const category = document.createElement("span");
            category.textContent = blog.category;

            const readMore = document.createElement("button");
            readMore.textContent = "Read More";

            readMore.addEventListener("click", () => {
                window.location.href =
                    `blog-details.html?id=${blog.id}`;
            });

            card.append(title, excerpt, category, readMore);

            latestBlogs.appendChild(card);

        });

    } catch (error) {

        console.log("Home Page Error:", error);

        latestBlogs.textContent = "Backend connection failed.";

    }

}

initHome();