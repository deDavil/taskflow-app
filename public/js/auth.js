const Auth = {
    isRegister: false,

    init() {
        const form = document.getElementById('auth-form');
        const toggleLink = document.getElementById('auth-toggle-link');

        toggleLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.isRegister = !this.isRegister;
            document.getElementById('name-group').hidden = !this.isRegister;
            document.getElementById('auth-submit').textContent = this.isRegister ? 'Sign Up' : 'Log In';
            document.getElementById('auth-toggle-text').textContent = this.isRegister ? 'Already have an account?' : "Don't have an account?";
            document.getElementById('auth-toggle-link').textContent = this.isRegister ? 'Log in' : 'Sign up';
            document.getElementById('auth-error').hidden = true;
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('auth-email').value;
            const password = document.getElementById('auth-password').value;
            const name = document.getElementById('auth-name').value;
            const errorEl = document.getElementById('auth-error');

            try {
                let result;
                if (this.isRegister) {
                    if (!name) { errorEl.textContent = 'Name is required'; errorEl.hidden = false; return; }
                    result = await API.register(email, password, name);
                } else {
                    result = await API.login(email, password);
                }
                API.setToken(result.token);
                App.showMain(result.user);
            } catch (err) {
                errorEl.textContent = err.message;
                errorEl.hidden = false;
            }
        });
    }
};
