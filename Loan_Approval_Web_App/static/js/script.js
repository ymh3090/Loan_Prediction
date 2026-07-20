/* =========================================================
   LOANIQ - FRONTEND LOGIC
========================================================= */


/* =========================================================
   DOM ELEMENTS
========================================================= */

const predictionForm = document.getElementById("predictionForm");

const predictButton = document.getElementById("predictButton");

const clearFormButton = document.getElementById("clearForm");

const emptyResult = document.getElementById("emptyResult");

const resultContent = document.getElementById("resultContent");

const resultTitle = document.getElementById("resultTitle");

const resultDescription = document.getElementById("resultDescription");

const resultIcon = document.getElementById("resultIcon");

const confidenceValue = document.getElementById("confidenceValue");

const confidenceProgress = document.getElementById("confidenceProgress");

const cibilStatus = document.getElementById("cibilStatus");

const loanStatus = document.getElementById("loanStatus");

const assetStatus = document.getElementById("assetStatus");

const currentTime = document.getElementById("currentTime");


/* =========================================================
   LIVE CLOCK
========================================================= */

function updateClock() {

    const now = new Date();

    const hours = String(
        now.getHours()
    ).padStart(2, "0");

    const minutes = String(
        now.getMinutes()
    ).padStart(2, "0");

    currentTime.textContent = `${hours}:${minutes}`;

}


updateClock();


setInterval(

    updateClock,

    1000

);


/* =========================================================
   FORM DATA
========================================================= */

function collectFormData() {

    const formData = new FormData(
        predictionForm
    );

    return {

        no_of_dependents: Number(
            formData.get("no_of_dependents")
        ),

        education: Number(
            formData.get("education")
        ),

        self_employed: Number(
            formData.get("self_employed")
        ),

        income_annum: Number(
            formData.get("income_annum")
        ),

        loan_amount: Number(
            formData.get("loan_amount")
        ),

        loan_term: Number(
            formData.get("loan_term")
        ),

        cibil_score: Number(
            formData.get("cibil_score")
        ),

        residential_assets_value: Number(
            formData.get(
                "residential_assets_value"
            )
        ),

        commercial_assets_value: Number(
            formData.get(
                "commercial_assets_value"
            )
        ),

        luxury_assets_value: Number(
            formData.get(
                "luxury_assets_value"
            )
        ),

        bank_asset_value: Number(
            formData.get(
                "bank_asset_value"
            )
        )

    };

}


/* =========================================================
   LOADING STATE
========================================================= */

function setLoadingState(isLoading) {

    if (isLoading) {

        predictButton.classList.add("loading");

        predictButton.disabled = true;

    } else {

        predictButton.classList.remove("loading");

        predictButton.disabled = false;

    }

}


/* =========================================================
   DISPLAY RESULT
========================================================= */

function displayResult(data) {

    const isApproved =
        data.result === "approved";


    // Hide Empty State

    emptyResult.style.display = "none";


    // Show Result

    resultContent.classList.add("show");


    // Result Title

    resultTitle.textContent =
        data.result_text;


    // Result Description

    if (isApproved) {

        resultDescription.textContent =
            "The AI model predicts a positive loan approval outcome based on the provided financial information.";

    } else {

        resultDescription.textContent =
            "The AI model predicts that the application may not meet the required approval criteria.";

    }


    // Result Icon

    if (isApproved) {

        resultIcon.classList.remove("rejected");

        resultIcon.innerHTML =
            '<i class="fa-solid fa-check"></i>';

    } else {

        resultIcon.classList.add("rejected");

        resultIcon.innerHTML =
            '<i class="fa-solid fa-xmark"></i>';

    }


    // Confidence

    const confidence =
        data.confidence;


    confidenceValue.textContent =
        `${confidence}%`;


    confidenceProgress.style.width =
        `${confidence}%`;


    // Analysis

    cibilStatus.textContent =
        data.analysis.cibil_status;


    loanStatus.textContent =
        data.analysis.loan_status;


    assetStatus.textContent =
        data.analysis.asset_status;


    // Scroll To Result On Mobile

    if (window.innerWidth <= 1150) {

        document.getElementById(
            "resultCard"
        ).scrollIntoView({

            behavior: "smooth",

            block: "center"

        });

    }

}


/* =========================================================
   PREDICTION REQUEST
========================================================= */

predictionForm.addEventListener(

    "submit",

    async function (event) {

        event.preventDefault();


        setLoadingState(true);


        const inputData =
            collectFormData();


        try {


            const response = await fetch(

                "/predict",

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify(

                        inputData

                    )

                }

            );


            const data =
                await response.json();


            if (!response.ok || !data.success) {

                throw new Error(

                    data.message ||
                    "Prediction failed."

                );

            }


            displayResult(data);


        } catch (error) {


            alert(

                error.message ||

                "Something went wrong. Please try again."

            );


        } finally {


            setLoadingState(false);


        }

    }

);


/* =========================================================
   CLEAR FORM
========================================================= */

clearFormButton.addEventListener(

    "click",

    function () {


        predictionForm.reset();


        // Hide Result

        resultContent.classList.remove(
            "show"
        );


        emptyResult.style.display =
            "flex";


        // Reset Confidence

        confidenceValue.textContent =
            "0%";


        confidenceProgress.style.width =
            "0%";


        // Reset Analysis

        cibilStatus.textContent =
            "-";


        loanStatus.textContent =
            "-";


        assetStatus.textContent =
            "-";


        // Reset Result Icon

        resultIcon.classList.remove(
            "rejected"
        );


        resultIcon.innerHTML =
            '<i class="fa-solid fa-check"></i>';


    }

);


/* =========================================================
   SIDEBAR NAVIGATION
========================================================= */

const navItems =
    document.querySelectorAll(
        ".nav-item"
    );


navItems.forEach(

    function (item) {


        item.addEventListener(

            "click",

            function () {


                navItems.forEach(

                    function (nav) {

                        nav.classList.remove(
                            "active"
                        );

                    }

                );


                item.classList.add(
                    "active"
                );


            }

        );

    }

);


/* =========================================================
   INPUT VALIDATION UX
========================================================= */

const inputs =
    document.querySelectorAll(

        "input, select"

    );


inputs.forEach(

    function (input) {


        input.addEventListener(

            "input",

            function () {

                input.classList.remove(
                    "input-error"
                );

            }

        );


        input.addEventListener(

            "change",

            function () {

                input.classList.remove(
                    "input-error"
                );

            }

        );

    }

);


/* =========================================================
   PAGE READY
========================================================= */

console.log(

    "LoanIQ AI System initialized successfully."

);