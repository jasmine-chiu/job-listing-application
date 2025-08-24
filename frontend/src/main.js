import { BACKEND_PORT } from './config.js';
// A helper you may want to use when uploading new images to the server.
import { fileToDataUrl } from './helpers.js';

import { 
	findElem,
	checkText,
	showPopup,
	toggle,
	activePageHTML,
	shooModal
} from "./helpers.js";

import { 
	showPage,
	formDetails
} from "./auth.js";

import {
	checkLike,
	sendComment,
	putLike,
	update,
	createJob
} from "./job.js";

import {
	selectProfile,
	createWatchForm,
	checkUpdate,
	checkWatch
} from "./profile.js";


// const pageTitle = "LurkforWork";

// for testing lol
showPage("login");

// redirect to register/login
document.getElementById("register-here-btn").addEventListener("click", () => showPage("register"));
document.getElementById("login-here-btn").addEventListener("click", () => showPage("login"));

let loginForm = document.getElementById("login-form");
let regoForm = document.getElementById("register-form");

// submit login details
document.getElementById("sign-in-btn").addEventListener("click", () => formDetails("login", loginForm));

// registering details, brings up error modal if passwords don't match
document.getElementById("register-btn").addEventListener("click", () => {
	const samePass = "samePass";
	const check = formDetails("register", regoForm);
	if (check === samePass) {
		const errorPopup = new bootstrap.Modal(document.getElementById("error-popup"), {
			keyboard: false
		})
		errorPopup.show();	
	}
});

// // logout
document.body.addEventListener("click", (e) => {
	if (e.target.classList.contains("logout-btn")) {
		localStorage.removeItem("token");
		localStorage.removeItem("userId");
		document.getElementById("your-profile-btn").innerHTML = "login<br>or<br>sign in"
		showPage("login");
	}
})

// expanding likes and comments
document.body.addEventListener("click", (e) => {
	if (e.target.classList.contains("view-likes-btn")) {
		// find the likesPopup corresponding to the postId
		const postId = e.target.id.replace("-view-likes-btn", "");
		showPopup(`${postId}-likes-popup`);
	}
	// find the commsPopup corresponding to the postId
	if (e.target.classList.contains("comm-btn")) {
		const postId = e.target.id.replace("-comm-btn", "");
		showPopup(`${postId}-comms-popup`);
	}
	if (e.target.classList.contains("view-comms-btn")) {
		const postId = e.target.id.replace("-view-comms-btn", "");	
		showPopup(`${postId}-comms-popup`);
	}
});

// liking a job, considering past-liked jobs
document.body.addEventListener("click", (e) => {
	// liking a job
	if (e.target.classList.contains("liked") || e.target.classList.contains("not-liked")) {
		const active = activePageHTML();
		const postId = e.target.id.replace("-like-btn", "");	
		const elems = active.getElementsByClassName("feed-container");
		const arr = Array.from(elems);
		arr.forEach((postObj) => {
			if (postObj.id === postId) {
				checkLike(postObj);
			}
		})
	}
})

// sending comments with "Shift" + "Enter",
// or with the comment btn
document.body.addEventListener("keyup", (e) => {
	if ((e.key === "Enter" && e.target.id === "comms-template")) {
		const commentBox = e.target;
		const postId = e.target.classList[1];
		const text = commentBox.querySelector("#comment-box").value;
		if (checkText(text)) {
			sendComment(postId, text);
		}
		shooModal();
	}
})

document.body.addEventListener("click", (e) => {
	// sending a comment
	if (e.target.classList.contains("send-comm-btn")) {
		const postId = e.target.id.replace("-send-comm-btn", "");
		const text = document.getElementById(`${postId}-comment-box`).value;
		console.log(postId);
		console.log(text);
		if (checkText(text)) {

			sendComment(postId, text);
			document.querySelectorAll(".modal-backdrop").forEach(backdrop => backdrop.remove());
		}
	}
})

// making displayed usernames clickable and redirect to profile
document.body.addEventListener("click", (e) => {
	if (e.target.classList.contains("c-username")) {
		const userId = e.target.id.replace("-c-username", "");
		shooModal();
		selectProfile(userId);
	}
})

// clicking on header takes you to feed
document.getElementById("site-title").addEventListener("click", (e) => {
	const page = activePageHTML();
	const pageId = page.id.replace("page-", "");
	if (pageId === "login" || pageId === "register") {
		return;
	} else {
		showPage("feed");
	}
})

// on a profile, see who's watching that user
document.body.addEventListener("click", (e) => {
	if (e.target.classList.contains("profile-watched-by-btn")) {
		const userId = e.target.id.replace("-profile-watched-by-btn", "");
		showPopup(`${userId}-watch-popup`);
	}
})

// toggles watching or not
document.body.addEventListener("click", (e) => {
	if (e.target.classList.contains("profile-watch-user-btn")) {
		const userId = e.target.id.replace("-profile-watch-user-btn", "");
		checkWatch(e.target, userId);
		if (e.target.classList.contains("watching")) {
			e.target.classList.remove("watching");
			e.target.classList.add("not-watching");
			checkWatch(e.target, userId);
		} 
	}
})

// toggles watching or not
document.body.addEventListener("click", (e) => {
	if (e.target.classList.contains("profile-watch-user-btn")) {
		const userId = e.target.id.replace("-profile-watch-user-btn", "");
		checkWatch(e.target, userId);
		if (e.target.classList.contains("not-watching")) {
			e.target.classList.add("watching");
			e.target.classList.remove("not-watching");
			checkWatch(e.target, userId);
		}
	}
})




// check if someone wants to update their details
document.getElementById("your-profile-btn").addEventListener("click", (e) => {
	if (e.target.innerHTML === "login<br>or<br>sign in") {
		return;
	}

	const page = activePageHTML();
	const userId = localStorage.getItem("userId");
	const pageId = page.id.replace("page-", "");
	let profileId = "";
	if (pageId === "profile") {
		const profile = page.querySelector("#profile-user-id");
		profileId = profile.innerHTML;
	}
	if (e.target.innerHTML === "view<br>your<br>profile" || pageId === "feed") {
		const userId = localStorage.getItem("userId");
		selectProfile(userId);
		showPage("profile");
		return;
	}
	else if (e.target.innerHTML === "update<br>your<br>profile" && pageId === "profile" && userId === profileId) {
		showPopup("update");
		return;
	}
})

// update own profile
document.body.addEventListener("click", (e) => {
	if (e.target.id === "save-changes-btn") {
		const userId = localStorage.getItem("userId");
		if (checkUpdate(userId) === "empty") {
			shooModal();
			showPopup("input-error-popup");
			return;
		}
		const form = document.getElementById("update");
		form.querySelector(".email-input").innerText = "";
		form.querySelector(".password-input").innerText = "";
		form.querySelector(".name-input").innerText = "";
		form.querySelector(".image-upload").value = "";
		shooModal();
	}
	// create job
	if (e.target.id === "job-btn") {
		showPopup("create-job-popup");
	}
	// if job is posted,
	if ((e.target.id) === "post-job-btn") {
		const title = document.getElementById("post-job-title").innerText;
		const dateStr = document.getElementById("post-job-date").value;
		const file = document.querySelector('input[type="file"]').files[0];
		const desc = document.getElementById("post-job-desc").innerText;
		if (createJob(title, dateStr, file, desc) === "invalid") {
			shooModal();
			showPopup("input-error-popup");
		}
		shooModal();
	}
})

// for the email watch form
document.body.addEventListener("click", (e) => {
	if (e.target.classList.contains("watch-btn")) {
		const userId = e.target.id.replace("-watch-btn", "");
		createWatchForm(userId);
		showPopup(`${userId}.-watch-form`);
	}
	if (e.target.classList.contains("watch-now-btn")) {
		const userId = e.target.id.replace("-watch-now-btn", "");
		const form = document.getElementById(`${userId}-watch`);
		const email = form.querySelector(".email-input").innerText;

		checkWatchEmail(email);
	}
})

