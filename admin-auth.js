(function () {
  const sessionKey = "techfix_admin_session";
  const loginScreen = document.getElementById("login-screen");
  const dashboard = document.getElementById("dashboard");
  const loginForm = document.getElementById("login-form");
  const loginStatus = document.getElementById("login-status");

  function showCorrectScreen() {
    const isLoggedIn = sessionStorage.getItem(sessionKey) === "true";

    loginScreen.hidden = isLoggedIn;
    dashboard.hidden = !isLoggedIn;

    if (isLoggedIn) {
      window.dispatchEvent(new Event("techfix:authenticated"));
    }
  }

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username === "admin" && password === "techfix2026") {
      sessionStorage.setItem(sessionKey, "true");
      loginStatus.textContent = "";
      showCorrectScreen();
    } else {
      loginStatus.textContent = "Incorrect demonstration username or password.";
    }
  });

  document
    .getElementById("logout-button")
    .addEventListener("click", function () {
      sessionStorage.removeItem(sessionKey);
      showCorrectScreen();
    });

  showCorrectScreen();
})();
