// // elements select kiye
// const btn = document.getElementById("searchBtn");
// const recipesDiv = document.getElementById("recipes");

// // search button click
// btn.addEventListener("click", function () {

//     const value = document.getElementById("searchInput").value;

//     // loading text
//     recipesDiv.innerHTML = "Loading...";

//     // API call
//     fetch("https://www.themealdb.com/api/json/v1/1/search.php?s=" + value)
//         .then(function (res) {
//             return res.json();
//         })
//         .then(function (data) {
//             showData(data.meals);
//         })
//         .catch(function () {
//             recipesDiv.innerHTML = "Error loading data";
//         });
// });


// // data show function
// function showData(meals) {

//     recipesDiv.innerHTML = "";

//     // agar kuch nahi mila
//     if (!meals) {
//         recipesDiv.innerHTML = "No recipes found";
//         return;
//     }

//     // har recipe ke liye
//     meals.map(function (meal) {

//         const div = document.createElement("div");

//         //  ingredients + measurement
//         let ingredients = "";

//         for (let i = 1; i <= 20; i++) {
//             let ing = meal["strIngredient" + i];
//             let measure = meal["strMeasure" + i];

//             if (ing && ing.trim() !== "") {
//                 ingredients += "<li>" + ing + " - " + measure + "</li>";
//             }
//         }

//         //  steps banaye
//         let steps = meal.strInstructions
//             .split(".")
//             .map(function (step) {
//                 return "<li>" + step + "</li>";
//             })
//             .join("");

//         // HTML card
//         div.innerHTML = `
//             <h3>${meal.strMeal}</h3>
//             <img src="${meal.strMealThumb}" class="recipe-img">

//             <div class="details" style="display:none;">
//                 <h4> ${meal.strCategory} |  ${meal.strArea}</h4>

//                 <h3> Ingredients:</h3>
//                 <ul>${ingredients}</ul>

//                 <h3> Steps:</h3>
//                 <ol>${steps}</ol>
//             </div>
//         `;

//         // click pe show/hide
//         const img = div.querySelector(".recipe-img");
//         const detailBox = div.querySelector(".details");

//         img.addEventListener("click", function () {
//             if (detailBox.style.display === "none") {
//                 detailBox.style.display = "block";
//             } else {
//                 detailBox.style.display = "none";
//             }
//         });

//         recipesDiv.appendChild(div);
//     });
// }











const recipesDiv = document.getElementById("recipes");
const btn = document.getElementById("searchBtn");


//  SEARCH (simple)
btn.addEventListener("click", function () {

    const value = document.getElementById("searchInput").value;

    recipesDiv.innerHTML = "Loading...";

    fetch("https://www.themealdb.com/api/json/v1/1/search.php?s=" + value)
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {

            if (!data.meals) {
                recipesDiv.innerHTML = "No recipes found";
                return;
            }

            //  VEG FILTER
            let vegMeals = data.meals.filter(function (meal) {
                return meal.strCategory !== "Beef" &&
                       meal.strCategory !== "Chicken" &&
                       meal.strCategory !== "Seafood";
            });

            showData(vegMeals);
        });
});


//  DEFAULT LOAD (ONLY VEG CATEGORIES)
window.onload = function () {

    recipesDiv.innerHTML = "Loading...";

    let categories = [
        "Vegetarian",
        "Dessert",
        "Starter",
        "Breakfast",
        "Pasta"
    ];

    let promises = categories.map(function (cat) {
        return fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=" + cat)
            .then(function (res) {
                return res.json();
            });
    });

    Promise.all(promises).then(function (results) {

        let allMeals = [];

        results.map(function (data) {
            allMeals = allMeals.concat(data.meals);
        });

        showData(allMeals);
    });
};


//  SHOW DATA
function showData(meals) {

    recipesDiv.innerHTML = "";

    if (!meals || meals.length === 0) {
        recipesDiv.innerHTML = "No veg recipes found";
        return;
    }

    meals.map(function (meal) {

        const div = document.createElement("div");

        div.innerHTML = `
            <h3>${meal.strMeal}</h3>
            <img src="${meal.strMealThumb}" class="recipe-img">
        `;

        // click → details
        div.querySelector(".recipe-img").addEventListener("click", function () {

            fetch("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + meal.idMeal)
                .then(function (res) {
                    return res.json();
                })
                .then(function (data) {
                    showDetails(data.meals[0], div);
                });
        });

        recipesDiv.appendChild(div);
    });
}


//  DETAILS
function showDetails(meal, div) {

    let ingredients = "";

    for (let i = 1; i <= 20; i++) {
        let ing = meal["strIngredient" + i];
        let measure = meal["strMeasure" + i];

        if (ing && ing.trim() !== "") {
            ingredients += "<li>" + ing + " - " + measure + "</li>";
        }
    }

    let steps = meal.strInstructions
        .split(".")
        .map(function (step) {
            return "<li>" + step + "</li>";
        })
        .join("");

    div.innerHTML += `
        <div class="details">
            <h4>${meal.strCategory} | ${meal.strArea}</h4>

            <h3> Ingredients:</h3>
            <ul>${ingredients}</ul>

            <h3> Steps:</h3>
            <ol>${steps}</ol>
        </div>
    `;
}