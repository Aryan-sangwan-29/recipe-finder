const recipesDiv = document.getElementById("recipes");
const btn = document.getElementById("searchBtn");
const filter = document.getElementById("filter");
const sort = document.getElementById("sort");

let allMeals = [];

window.onload = function () {
    fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegetarian")
        .then(res => res.json())
        .then(data => {
            allMeals = data.meals;
            showData(allMeals);
        });
};

btn.addEventListener("click", function () {
    const value = document.getElementById("searchInput").value;

    fetch("https://www.themealdb.com/api/json/v1/1/search.php?s=" + value)
        .then(res => res.json())
        .then(data => {
            allMeals = data.meals || [];
            applyAll();
        });
});

function applyAll() {

    let meals = [...allMeals];

    const filterValue = filter.value;

    if (filterValue !== "all") {
        meals = meals.filter(m => m.strArea === filterValue);
    }

    if (sort.value === "az") {
        meals.sort((a, b) => a.strMeal.localeCompare(b.strMeal));
    } else if (sort.value === "za") {
        meals.sort((a, b) => b.strMeal.localeCompare(a.strMeal));
    }

    showData(meals);
}

filter.addEventListener("change", applyAll);
sort.addEventListener("change", applyAll);

function showData(meals) {

    recipesDiv.innerHTML = "";

    if (!meals || meals.length === 0) {
        recipesDiv.innerHTML = "No recipes found";
        return;
    }

    meals.forEach(meal => {

        const div = document.createElement("div");
        div.classList.add("card");

        div.innerHTML = `
            <h3>${meal.strMeal}</h3>
            <img src="${meal.strMealThumb}">
        `;

        div.querySelector("img").addEventListener("click", function () {

            fetch("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + meal.idMeal)
                .then(res => res.json())
                .then(data => showDetails(data.meals[0], div));
        });

        recipesDiv.appendChild(div);
    });
}

function showDetails(meal, div) {

    let ingredients = "";

    for (let i = 1; i <= 20; i++) {
        let ing = meal["strIngredient" + i];
        let measure = meal["strMeasure" + i];

        if (ing && ing.trim() !== "") {
            ingredients += `<li>${ing} - ${measure}</li>`;
        }
    }

    let steps = meal.strInstructions
        .split(".")
        .map(step => `<li>${step}</li>`)
        .join("");

    const detailDiv = document.createElement("div");
    detailDiv.classList.add("details");

    detailDiv.innerHTML = `
        <b>Ingredients:</b>
        <ul>${ingredients}</ul>
        <b>Steps:</b>
        <ol>${steps}</ol>
    `;

    div.appendChild(detailDiv);
}
const darkBtn = document.getElementById("darkBtn");

darkBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark");
});
