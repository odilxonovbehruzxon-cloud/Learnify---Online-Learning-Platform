
const courses = [
    {
        id: 1,
        title: "Complete Web Development",
        category: "Development",
        description: "Learn HTML, CSS, JavaScript and build modern websites.",
        price: 49,
        image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
    },
    {
        id: 2,
        title: "UI/UX Design Masterclass",
        category: "Design",
        description: "Learn to create beautiful and user-friendly interfaces.",
        price: 39,
        image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800"
    },
    {
        id: 3,
        title: "Digital Marketing",
        category: "Marketing",
        description: "Master SEO, social media and online advertising.",
        price: 35,
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800"
    },
    {
        id: 4,
        title: "Business Fundamentals",
        category: "Business",
        description: "Understand business strategy and entrepreneurship.",
        price: 45,
        image: "https://images.unsplash.com/photo-1460472178825-e5240623afd5?w=800"
    },
    {
        id: 5,
        title: "JavaScript for Beginners",
        category: "Development",
        description: "Start programming with JavaScript step by step.",
        price: 29,
        image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800"
    },
    {
        id: 6,
        title: "Graphic Design Essentials",
        category: "Design",
        description: "Develop your creativity and graphic design skills.",
        price: 32,
        image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800"
    }
];

let currentUser = JSON.parse(localStorage.getItem("learnifyUser")) || null;

let enrolledCourses = JSON.parse(
    localStorage.getItem("learnifyEnrolled")
) || [];


// PAGE NAVIGATION

function showPage(pageId) {

    const protectedPages = ["dashboard"];

    if (protectedPages.includes(pageId) && !currentUser) {
        showToast("Please log in to access your dashboard.");
        pageId = "login";
    }

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );
    });

    if (pageId === "dashboard") {
        renderDashboard();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// NAVIGATION BUTTONS

document.querySelectorAll(".nav-link").forEach(button => {

    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });

});


// RENDER COURSE CARDS

function renderCourses(list, containerId, showEnroll = true) {

    const container = document.getElementById(containerId);

    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                No courses found. Try another search.
            </p>
        `;
        return;
    }

    container.innerHTML = list.map(course => `

        <article class="course-card">

            <div class="course-image">
                <img
                    src="${course.image}"
                    alt="${course.title}"
                    loading="lazy"
                >
            </div>

            <div class="course-body">

                <span class="course-category">
                    ${course.category}
                </span>

                <h3>${course.title}</h3>

                <p>${course.description}</p>

                <div class="course-bottom">

                    <span class="course-price">
                        $${course.price}
                    </span>

                    ${
                        showEnroll
                        ? `
                            <button
                                class="btn btn-primary"
                                onclick="enrollCourse(${course.id})"
                            >
                                Enroll Now
                            </button>
                        `
                        : `
                            <span class="course-category">
                                Enrolled ✓
                            </span>
                        `
                    }

                </div>

            </div>

        </article>

    `).join("");

}


// SEARCH AND FILTER

function renderAllCourses() {

    const searchInput = document.getElementById("courseSearch");
    const categoryInput = document.getElementById("categoryFilter");

    if (!searchInput || !categoryInput) return;

    const search = searchInput.value.toLowerCase();
    const category = categoryInput.value;

    const filteredCourses = courses.filter(course => {

        const matchesSearch =
            course.title.toLowerCase().includes(search) ||
            course.description.toLowerCase().includes(search) ||
            course.category.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" ||
            course.category === category;

        return matchesSearch && matchesCategory;

    });

    renderCourses(filteredCourses, "allCourses");

}

document.getElementById("courseSearch").addEventListener(
    "input",
    renderAllCourses
);

document.getElementById("categoryFilter").addEventListener(
    "change",
    renderAllCourses
);


// ENROLL IN COURSE

function enrollCourse(courseId) {

    if (!currentUser) {
        showToast("Please log in before enrolling.");
        showPage("login");
        return;
    }

    if (enrolledCourses.includes(courseId)) {
        showToast("You are already enrolled in this course.");
        return;
    }

    enrolledCourses.push(courseId);

    localStorage.setItem(
        "learnifyEnrolled",
        JSON.stringify(enrolledCourses)
    );

    showToast("Successfully enrolled!");

    renderAllCourses();

}


// STUDENT DASHBOARD

function renderDashboard() {

    if (!currentUser) return;

    document.getElementById("dashboardName").textContent =
        currentUser.name;

    const myCourses = courses.filter(course =>
        enrolledCourses.includes(course.id)
    );

    document.getElementById("enrolledCount").textContent =
        myCourses.length;

    renderCourses(myCourses, "myCourses", false);

}


// HEADER UPDATE

function updateHeader() {

    document.getElementById("guestActions")
        .classList.toggle("hidden", !!currentUser);

    document.getElementById("userActions")
        .classList.toggle("hidden", !currentUser);

}


// REGISTER

document.getElementById("registerForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const name = document.getElementById("registerName")
            .value.trim();

        const email = document.getElementById("registerEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("registerPassword")
            .value;

        const users = JSON.parse(
            localStorage.getItem("learnifyUsers")
        ) || [];

        if (users.some(user => user.email === email)) {
            showToast("This email is already registered.");
            return;
        }

        const newUser = {
            name,
            email,
            password
        };

        users.push(newUser);

        localStorage.setItem(
            "learnifyUsers",
            JSON.stringify(users)
        );

        currentUser = {
            name,
            email
        };

        localStorage.setItem(
            "learnifyUser",
            JSON.stringify(currentUser)
        );

        this.reset();

        updateHeader();

        showToast("Account created successfully!");

        showPage("dashboard");

    }
);


// LOGIN

document.getElementById("loginForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword")
            .value;

        const users = JSON.parse(
            localStorage.getItem("learnifyUsers")
        ) || [];

        const user = users.find(item =>
            item.email === email &&
            item.password === password
        );

        if (!user) {
            showToast("Incorrect email or password.");
            return;
        }

        currentUser = {
            name: user.name,
            email: user.email
        };

        localStorage.setItem(
            "learnifyUser",
            JSON.stringify(currentUser)
        );

        this.reset();

        updateHeader();

        showToast("Welcome back!");

        showPage("dashboard");

    }
);


// LOGOUT

function logout() {

    currentUser = null;

    localStorage.removeItem("learnifyUser");

    updateHeader();

    showToast("You have logged out.");

    showPage("home");

}


// TOAST NOTIFICATION

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);

}


// INITIALIZE APPLICATION

renderCourses(
    courses.slice(0, 3),
    "homeCourses"
);

renderAllCourses();

updateHeader();
