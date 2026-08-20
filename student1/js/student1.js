if (document.body.id === "location-page") {

    const apiKey = "9b192664d1c43ae81ec2c7d2bec1cf90";

    const url = `https://api.openweathermap.org/data/2.5/weather?q=Threlkeld&units=metric&appid=${apiKey}`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            const temp = Math.round(data.main.temp);
            const desc = data.weather[0].description;
            const icon = data.weather[0].icon;

            document.getElementById("weather-content").innerHTML = `
                <h3 class="card-title mb-3">Current Weather</h3>
                <div class="d-flex align-items-center justify-content-center gap-3">
                    <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="Weather icon">
                    <div>
                        <strong>${temp}°C</strong><br>
                        <span class="text-capitalize">${desc}</span>
                    </div>
                </div>
            `;
        })
        .catch(error => {
            document.getElementById("weather-content").innerHTML =
                "Weather data unavailable right now.";
            console.error(error);
        });


    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=Threlkeld&units=metric&appid=${apiKey}`;

    fetch(forecastUrl)
        .then(response => response.json())
        .then(data => {

            const daily = data.list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 3);

            let forecastHTML = "";

            daily.forEach(day => {
                const date = new Date(day.dt_txt).toLocaleDateString("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "short"
                });

                const temp = Math.round(day.main.temp);
                const icon = day.weather[0].icon;
                const desc = day.weather[0].description;

                forecastHTML += `
                    <div class="col-12 col-md-4">
                        <div class="forecast-card p-3 rounded">
                            <h5>${date}</h5>
                            <img src="https://openweathermap.org/img/wn/${icon}.png">
                            <p class="m-0"><strong>${temp}°C</strong></p>
                            <p class="text-capitalize small">${desc}</p>
                        </div>
                    </div>
                `;
            });

            document.getElementById("forecast-content").innerHTML = forecastHTML;
        })
        .catch(error => console.error("Forecast error:", error));
}


if (document.body.id === "about-page") {

    const reviewList = document.getElementById("review-list");
    const sortSelect = document.getElementById("sort-reviews");
    const prevBtn = document.getElementById("prev-page");
    const nextBtn = document.getElementById("next-page");
    const reviewContainer = document.getElementById("review-container");
    const reviewForm = document.getElementById("review-form");
    const starRating = document.getElementById("star-rating");

    let allReviews = [];
    let currentPage = 1;
    const reviewsPerPage = 2;
    let selectedRating = 0;

    const apiURL = "https://jsonplaceholder.typicode.com/comments";

    starRating.querySelectorAll("span").forEach(star => {
        star.addEventListener("click", () => {
            selectedRating = parseInt(star.dataset.value);

            starRating.querySelectorAll("span").forEach(s => {
                s.style.color = s.dataset.value <= selectedRating ? "gold" : "gray";
            });
        });
    });

    fetch(apiURL + "?_limit=20")
        .then(res => res.json())
        .then(reviews => {
            allReviews = reviews.map(r => ({
                name: r.name,
                body: r.body,
                rating: Math.floor(Math.random() * 5) + 1,
                timestamp: Date.now() - Math.random() * 100000000
            }));

            renderReviews();
        });

    sortSelect.addEventListener("change", () => {
        currentPage = 1;
        renderReviews();
    });

    prevBtn.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            renderReviews();
        }
    });

    nextBtn.addEventListener("click", () => {
        if (currentPage < Math.ceil(allReviews.length / reviewsPerPage)) {
            currentPage++;
            renderReviews();
        }
    });

    reviewForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("review-name").value;
        const text = document.getElementById("review-text").value;

        if (selectedRating === 0) {
            alert("Please select a star rating.");
            return;
        }

        const newReview = {
            name,
            body: text,
            rating: selectedRating,
            timestamp: Date.now()
        };

        allReviews.unshift(newReview);
        currentPage = 1;
        renderReviews();

        reviewForm.reset();
        selectedRating = 0;
        starRating.querySelectorAll("span").forEach(s => s.style.color = "gray");

        alert("Thank you for your review!");
    });

    function renderReviews() {
        reviewList.innerHTML = "";
        reviewContainer.innerHTML = "";

        let sorted = [...allReviews];

        if (sortSelect.value === "newest") sorted.sort((a, b) => b.timestamp - a.timestamp);
        if (sortSelect.value === "oldest") sorted.sort((a, b) => a.timestamp - b.timestamp);
        if (sortSelect.value === "highest") sorted.sort((a, b) => b.rating - a.rating);
        if (sortSelect.value === "lowest") sorted.sort((a, b) => a.rating - b.rating);

        const start = (currentPage - 1) * reviewsPerPage;
        const pageReviews = sorted.slice(start, start + reviewsPerPage);

        pageReviews.forEach((review, index) => {
            const stars = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

            reviewList.innerHTML += `
                <div class="list-group-item review-item">
                    <h6 class="fw-bold">${review.name}</h6>
                    <div class="text-warning">${stars}</div>
                    <p class="m-0">"${review.body}"</p>
                </div>
            `;

            reviewContainer.innerHTML += `
                <div class="carousel-item ${index === 0 ? "active" : ""}">
                    <div class="p-4 text-center">
                        <h5 class="fw-bold">${review.name}</h5>
                        <div class="text-warning fs-4">${stars}</div>
                        <p class="fst-italic">"${review.body}"</p>
                    </div>
                </div>
            `;
        });
    }
}

