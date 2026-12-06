document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");

  function shakeElement(el) {
    if (!el) return;
    el.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-7px)" },
        { transform: "translateX(7px)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(4px)" },
        { transform: "translateX(0)" }
      ],
      { duration: 320, easing: "ease-out" }
    );
  }

  function redirectToPortfolio(message = "Entering Our Gallery...") {
    let loader = document.getElementById("redirectLoader");
    if (!loader) {
      loader = document.createElement("div");
      loader.id = "redirectLoader";
      loader.className = "redirect-loader";
      loader.innerHTML = `
        <div class="loader-ring" aria-hidden="true"></div>
        <p class="loader-text">${message}</p>
      `;
      document.body.appendChild(loader);
    } else {
      const textEl = loader.querySelector(".loader-text");
      if (textEl) textEl.textContent = message;
    }

    requestAnimationFrame(() => {
      loader.classList.add("active");
    });

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1100);
  }

  function showFormMessage(form, message, isError = true) {
    if (!form) return;

    let msgEl = form.querySelector(".auth-message");
    if (!msgEl) {
      msgEl = document.createElement("p");
      msgEl.className = "auth-message";
      msgEl.setAttribute("role", "alert");
      const submitBtn = form.querySelector('button[type="submit"]') || form.lastElementChild;
      if (submitBtn) {
        submitBtn.insertAdjacentElement("beforebegin", msgEl);
      } else {
        form.appendChild(msgEl);
      }
    }

    msgEl.textContent = message;
    msgEl.classList.toggle("is-error", isError);
    msgEl.classList.toggle("is-success", !isError);

    if (isError) {
      shakeElement(msgEl);
    }
  }

  function attachPasswordToggles() {
    const passwordInputs = document.querySelectorAll('input[type="password"]');

    passwordInputs.forEach((input) => {
      if (!input.parentElement || input.parentElement.classList.contains("password-field")) {
        return;
      }

      const wrapper = document.createElement("div");
      wrapper.className = "password-field";
      input.parentNode.insertBefore(wrapper, input);
      wrapper.appendChild(input);

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "password-toggle";
      toggleBtn.setAttribute("aria-label", "Show password");
      toggleBtn.textContent = "Show";

      toggleBtn.addEventListener("click", () => {
        const isHidden = input.type === "password";
        input.type = isHidden ? "text" : "password";
        toggleBtn.textContent = isHidden ? "Hide" : "Show";
        toggleBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
        toggleBtn.animate(
          [{ transform: "translateY(-50%) scale(0.9)" }, { transform: "translateY(-50%) scale(1)" }],
          { duration: 160, easing: "ease-out" }
        );
      });

      wrapper.appendChild(toggleBtn);
    });
  }

  function attachPasswordStrengthMeter(passwordInput) {
    if (!passwordInput) return;

    const group = passwordInput.closest(".input-group");
    if (!group || group.querySelector(".password-strength")) return;

    const meter = document.createElement("div");
    meter.className = "password-strength";
    group.appendChild(meter);

    passwordInput.addEventListener("input", () => {
      const val = passwordInput.value;
      if (!val) {
        meter.textContent = "";
        meter.style.opacity = "0";
        return;
      }

      let score = 0;
      if (val.length >= 6) score++;
      if (val.length >= 10) score++;
      if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      const labels = ["Weak password", "Fair password", "Good password", "Strong password"];
      const colors = ["#fca5a5", "#fcd34d", "#93c5fd", "#6ee7b7"];
      const idx = Math.min(labels.length - 1, Math.max(0, score - 1));

      meter.textContent = labels[idx];
      meter.style.color = colors[idx];
      meter.style.opacity = "1";
    });
  }

  attachPasswordToggles();

  //para di makalimut asa: 1. Login Form Logic
  if (loginForm) {
    const emailInput = document.getElementById("loginEmail");
    const passwordInput = document.getElementById("loginPassword");
    const rememberCheckbox = loginForm.querySelector(".circle-checkbox");
    const forgotLink = loginForm.querySelector(".forgot-link");

    const rememberedEmail = localStorage.getItem("rememberedLoginEmail");
    if (rememberedEmail && emailInput) {
      emailInput.value = rememberedEmail;
      if (rememberCheckbox) rememberCheckbox.checked = true;
    }

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = emailInput ? emailInput.value.trim() : "";
      const password = passwordInput ? passwordInput.value : "";

      if (!email || !password) {
        showFormMessage(loginForm, "Please enter both your email and password.");
        return;
      }

      if (rememberCheckbox && rememberCheckbox.checked) {
        localStorage.setItem("rememberedLoginEmail", email);
      } else {
        localStorage.removeItem("rememberedLoginEmail");
      }

      const displayName = email.split("@")[0] || "Member";
      localStorage.setItem("portfolioUser", displayName);

      redirectToPortfolio(`Welcome back, ${displayName}! Loading gallery...`);
    });

    if (forgotLink) {
      forgotLink.addEventListener("click", (e) => {
        e.preventDefault();
        const email = emailInput ? emailInput.value.trim() : "";
        if (!email) {
          showFormMessage(loginForm, "Enter your email above first so we can help reset it.");
        } else {
          showFormMessage(loginForm, `Password reset instructions prepared for ${email}.`, false);
        }
      });
    }
  }

  //para di makalimut asa: 2. Sign-Up Form Logic
  if (signupForm) {
    const nameInput = document.getElementById("signupName");
    const emailInput = document.getElementById("signupEmail");
    const passwordInput = document.getElementById("signupPassword");
    const confirmInput = document.getElementById("signupConfirmPassword");

    attachPasswordStrengthMeter(passwordInput);

    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const fullName = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const password = passwordInput ? passwordInput.value : "";
      const confirmPassword = confirmInput ? confirmInput.value : "";

      if (!fullName || !email || !password || !confirmPassword) {
        showFormMessage(signupForm, "Please fill out all fields to create an account.");
        return;
      }

      if (password.length < 6) {
        showFormMessage(signupForm, "Password must be at least 6 characters long.");
        return;
      }

      if (password !== confirmPassword) {
        showFormMessage(signupForm, "Passwords do not match.");
        return;
      }

      localStorage.setItem("portfolioUser", fullName);
      redirectToPortfolio(`Welcome, ${fullName}! Loading gallery...`);
    });
  }

  //para di makalimut asa: 3. Social Sign-Up / Sign-In Buttons
  const googleBtn = document.getElementById("googleSignup");
  const facebookBtn = document.getElementById("facebookSignup");

  function handleSocialAuth(providerName) {
    localStorage.setItem("portfolioUser", `${providerName} User`);
    redirectToPortfolio(`Signing in with ${providerName}...`);
  }

  if (googleBtn) {
    googleBtn.addEventListener("click", () => handleSocialAuth("Google"));
  }

  if (facebookBtn) {
    facebookBtn.addEventListener("click", () => handleSocialAuth("Facebook"));
  }
});