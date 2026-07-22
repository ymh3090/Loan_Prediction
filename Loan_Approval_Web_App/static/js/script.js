/* =========================================================
   LOANIQ - FRONTEND LOGIC
========================================================= */


/* =========================================================
   DOM ELEMENTS
========================================================= */

const dom = {

    predictionForm: document.getElementById("predictionForm"),
    predictButton: document.getElementById("predictButton"),
    clearFormButton: document.getElementById("clearForm"),
    randomizeButton: document.getElementById("randomizeForm"),

    emptyResult: document.getElementById("emptyResult"),
    resultContent: document.getElementById("resultContent"),
    errorResult: document.getElementById("errorResult"),
    errorMessage: document.getElementById("errorMessage"),
    dismissError: document.getElementById("dismissError"),

    resultTitle: document.getElementById("resultTitle"),
    resultDescription: document.getElementById("resultDescription"),
    resultIcon: document.getElementById("resultIcon"),

    confidenceValue: document.getElementById("confidenceValue"),
    confidenceProgress: document.getElementById("confidenceProgress"),

    cibilStatus: document.getElementById("cibilStatus"),
    loanStatus: document.getElementById("loanStatus"),
    assetStatus: document.getElementById("assetStatus"),

    currentTime: document.getElementById("currentTime"),

    navItems: document.querySelectorAll(".nav-item"),
    sections: document.querySelectorAll("main section[id]"),
    inputs: document.querySelectorAll("input, select")

};


/* =========================================================
   LIVE CLOCK
========================================================= */

const clock = {

    init() {
        this.update();
        setInterval(() => this.update(), 1000);
    },

    update() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        dom.currentTime.textContent = `${hours}:${minutes}:${String(now.getSeconds())}`;
    }

};


/* =========================================================
   RESULT PANEL
   (three mutually-exclusive states: empty / content / error)
========================================================= */

const resultPanel = {

    hideAll() {
        dom.emptyResult.style.display = "none";
        dom.resultContent.classList.remove("show");
        dom.errorResult.classList.remove("show");
    },

    showEmpty() {
        this.hideAll();
        dom.emptyResult.style.display = "flex";

        dom.confidenceValue.textContent = "0%";
        dom.confidenceProgress.style.width = "0%";

        dom.cibilStatus.textContent = "-";
        dom.loanStatus.textContent = "-";
        dom.assetStatus.textContent = "-";

        dom.resultIcon.classList.remove("rejected");
        dom.resultIcon.innerHTML = '<i class="fa-solid fa-check"></i>';
    },

    showError(message) {
        this.hideAll();
        dom.errorMessage.textContent =
            message || "Something went wrong. Please try again.";
        dom.errorResult.classList.add("show");
    },

    showResult(data) {
        this.hideAll();
        dom.resultContent.classList.add("show");

        const isApproved = data.result === "approved";

        dom.resultTitle.textContent = data.result_text;

        dom.resultDescription.textContent = isApproved
            ? "The AI model predicts a positive loan approval outcome based on the provided financial information."
            : "The AI model predicts that the application may not meet the required approval criteria.";

        dom.resultIcon.classList.toggle("rejected", !isApproved);
        dom.resultIcon.innerHTML = isApproved
            ? '<i class="fa-solid fa-check"></i>'
            : '<i class="fa-solid fa-xmark"></i>';

        const confidence = data.confidence;
        dom.confidenceValue.textContent = `${confidence}%`;
        dom.confidenceProgress.style.width = `${confidence}%`;

        dom.cibilStatus.textContent = data.analysis.cibil_status;
        dom.loanStatus.textContent = data.analysis.loan_status;
        dom.assetStatus.textContent = data.analysis.asset_status;

        // Scroll to result on mobile / narrow layouts
        if (window.innerWidth <= 1150) {
            document.getElementById("resultCard").scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }

};


/* =========================================================
   FORM
========================================================= */

const form = {

    collect() {
        const formData = new FormData(dom.predictionForm);

        return {
            no_of_dependents: Number(formData.get("no_of_dependents")),
            education: Number(formData.get("education")),
            self_employed: Number(formData.get("self_employed")),
            income_annum: Number(formData.get("income_annum")),
            loan_amount: Number(formData.get("loan_amount")),
            loan_term: Number(formData.get("loan_term")),
            cibil_score: Number(formData.get("cibil_score")),
            residential_assets_value: Number(formData.get("residential_assets_value")),
            commercial_assets_value: Number(formData.get("commercial_assets_value")),
            luxury_assets_value: Number(formData.get("luxury_assets_value")),
            bank_asset_value: Number(formData.get("bank_asset_value"))
        };
    },

    setLoading(isLoading) {
        dom.predictButton.classList.toggle("loading", isLoading);
        dom.predictButton.disabled = isLoading;
    },

    async submitPrediction(event) {
        event.preventDefault();

        form.setLoading(true);

        const inputData = form.collect();

        try {

            const response = await fetch("/predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(inputData)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Prediction failed.");
            }

            resultPanel.showResult(data);

        } catch (error) {

            resultPanel.showError(error.message);

        } finally {

            form.setLoading(false);

        }
    },

    clear() {
        dom.predictionForm.reset();
        resultPanel.showEmpty();
    },

    randomize() {

        const randInt = (min, max, step = 1) => {
            const steps = Math.floor((max - min) / step);
            return min + Math.floor(Math.random() * (steps + 1)) * step;
        };

        const setValue = (name, value) => {
            const field = dom.predictionForm.elements[name];
            if (field) field.value = value;
        };

        setValue("no_of_dependents", randInt(0, 5));
        setValue("education", Math.random() < 0.5 ? "1" : "0");
        setValue("self_employed", Math.random() < 0.5 ? "1" : "0");
        setValue("income_annum", randInt(200000, 2000000, 10000));
        setValue("loan_amount", randInt(50000, 1500000, 10000));
        setValue("loan_term", randInt(2, 20, 2));
        setValue("cibil_score", randInt(300, 900, 5));
        setValue("residential_assets_value", randInt(0, 2000000, 10000));
        setValue("commercial_assets_value", randInt(0, 1000000, 10000));
        setValue("luxury_assets_value", randInt(0, 500000, 10000));
        setValue("bank_asset_value", randInt(0, 500000, 10000));

        dom.inputs.forEach((input) => input.classList.remove("input-error"));
    }

};


/* =========================================================
   SIDEBAR NAVIGATION (click + scroll-spy)
========================================================= */

const navigation = {

    init() {
        dom.navItems.forEach((item) => {
            item.addEventListener("click", () => this.setActive(item));
        });

        if (dom.sections.length && "IntersectionObserver" in window) {
            this.observeSections();
        }
    },

    setActive(activeItem) {
        dom.navItems.forEach((nav) => nav.classList.remove("active"));
        activeItem.classList.add("active");
    },

    observeSections() {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    const match = document.querySelector(
                        `.nav-item[href="#${entry.target.id}"]`
                    );

                    if (match) this.setActive(match);
                });
            },
            {
                // Trigger when a section occupies the vertical center of the viewport
                rootMargin: "-45% 0px -45% 0px",
                threshold: 0
            }
        );

        dom.sections.forEach((section) => observer.observe(section));
    }

};


/* =========================================================
   INPUT VALIDATION UX
========================================================= */

const inputValidation = {

    init() {
        dom.inputs.forEach((input) => {
            const clearError = () => input.classList.remove("input-error");
            input.addEventListener("input", clearError);
            input.addEventListener("change", clearError);
        });
    }

};


/* =========================================================
   PAGE READY
========================================================= */

clock.init();
navigation.init();
inputValidation.init();

dom.predictionForm.addEventListener("submit", form.submitPrediction);
dom.clearFormButton.addEventListener("click", () => form.clear());
dom.randomizeButton.addEventListener("click", () => form.randomize());
dom.dismissError.addEventListener("click", () => resultPanel.showEmpty());

console.log("LoanIQ AI System initialized successfully.");