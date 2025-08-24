import { apiCall } from "./helpers.js";

import { 
	getFeed,
	createPosts,
} from "./job.js";

import {
	newProfile
} from "./profile.js";

// shows a page based on the name of the page passed to the function,
// ensuring all other pages are hidden to fit the param.s of an SPA
export const showPage = (pageName) => {
	const pages = document.querySelectorAll('.page-container');
	for (const page of pages) {
		page.classList.add("hide");
		page.classList.remove("active")
	}
	document.getElementById(`page-${pageName}`).classList.remove("hide");
	document.getElementById(`page-${pageName}`).classList.add("active");
		
	if (pageName === "feed") {
		const firstLoad = document.getElementById("page-feed");
		firstLoad.classList.add("first-load");

		document.getElementById("your-profile-btn").innerHTML = "view<br>your<br>profile";

		getFeed().then((allPosts) => {
			createPosts(allPosts, "blank-feed");
		})
		.catch((err) => console.error(err));
	}

	// clear login/rego forms
	document.forms[0].reset();
	document.forms[1].reset();
}


// stores data from login/registration form in dataStore
// by interacting w/ route (post, get)
// depending on form type, either compares with existing data store
// or runs validity checks
export const formDetails = (detailsType, form) => {
	if (detailsType === "login") {
		return postLogin(form);
	} else if (detailsType === "register") {
		return postRego(form);
	}   
}

const postLogin = (loginForm) => {
	// check all inputs are filled
	const logEmail = loginForm.elements.username.value;
	const logPass = loginForm.elements.password.value;

	// post these details, check for return err.
	const userLogin = {
		"email": logEmail,
		"password": logPass
	}

	apiCall("/auth/login", "POST", userLogin)
		.then(data => {
			localStorage.setItem("token", data.token);
			localStorage.setItem("userId", data.userId);
			
			document.getElementById("your-profile-btn").innerHTML = "your<br>profile"

			newProfile(data.userId);
			showPage("feed");
		})
		.catch(err => {
			return console.error(err)
		});

	
}

// helper function: checks for valid password confirmation, then calls API
const postRego = (regoForm) => {
	const regEmail = regoForm.elements.email.value;
	const regName = regoForm.elements.name.value;
	const regPass = regoForm.elements.password.value;
	const regPassConfirm = regoForm.elements.cpassword.value;

	// validity check all details
	if (regPass !== regPassConfirm) {
		const samePass = "samePass";
		return samePass;
	}

	const userRego = {
		"email": regEmail,
		"password": regPass,
		"name": regName
	}

	apiCall("/auth/register", "POST", userRego)
		.then(data => {
			localStorage.setItem("token", data.token);
			showPage("feed");
		})
		.catch(err => {
			return console.error(err)
		});
}