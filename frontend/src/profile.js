import { 
	apiCall,
	findElem,
	fileToDataUrl,
	appendHelper,
	checkText
} from "./helpers.js"

import {
	createPosts,
	addLikes,
	addComments
} from "./job.js"

import {
	showPage
} from "./auth.js"

// send GET to find user details
export const getUser = (userId) => {
	return apiCall("/user", "GET", `userId=${userId}`)
		.then((data) => {
			return data;
		})
		.catch(err => {
			return console.error(err);
		})
}

// find the userId the active profile belongs to
const activeProfile = () => {
	const activeProfile = document.getElementsByClassName("active");
	const check = Array.from(activeProfile)[0];
	console.log(check);
	return check;
}

// used to display the profile of an individual, making a template and showing it
export const selectProfile = (userId) => {
	// check if profile already being displayed
	clear();
	const blankProfile = document.getElementById("blank-profile");

	const userProfile = document.getElementById(`${userId}-profile`);
	const yourId = localStorage.getItem("userId");
	if (userId === yourId) {
		document.getElementById("your-profile-btn").innerHTML = "update<br>your<br>profile";
	}

	if (userProfile !== null) {
		blankProfile.appendChild(userProfile);
	} else {
		newUserProfile(userId);
		if (userId === yourId) {
			document.getElementById("your-profile-btn").innerHTML = "update<br>your<br>profile";
		}
		showPage("profile");
	}
}

// starts getting details for a user profile
const newUserProfile = (userId) => {
	return getUser(userId)
		.then((data) => {

			const userObj = {
				userId: data.id,
				userEmail: data.email,
				userName: data.name,
				userImg: data.image,
				userWatchedBy: data.usersWhoWatchMeUserIds,
				userJobs: data.jobs
			}

			const newProfile = buildProfile(userObj);
			if (newProfile) {
				appendHelper(newProfile, "blank-profile");
			}

			return data;
		})
		.catch((err) => console.error(err));
}

// prolly will pass down entire obj dang
const buildProfile = (userObj) => {
	// ensuring no duplicate profiles are built
	if (document.getElementById(`${userObj.userId}-profile`) !== null) {
		return;
	}

	const template = document.getElementById("profile-template");
	const node = template.cloneNode(true);
	
	node.removeAttribute("id");
	node.id = `${userObj.userId}-profile`;

	const name = userObj.userName;
	node.removeAttribute("class");
	node.querySelector(".profile-pic").src = userObj.userImg;
	node.querySelector(".profile-user-name").innerHTML = name;
	node.querySelector(".profile-user-id").innerHTML = userObj.userId;
	node.querySelector(".profile-user-email").innerHTML = userObj.userEmail;
	const numWatch = userObj.userWatchedBy.length;
	if (numWatch === 1) {
		node.querySelector(".profile-watched-by-btn").innerHTML = `<b>${numWatch}</b> watcher`;
	} else {
		node.querySelector(".profile-watched-by-btn").innerHTML = `<b>${numWatch}</b> watchers`;
	}

	idBtn(node, userObj.userId);

	// include 's & s' functionality
	if (name[name.length - 1] === 's') {
		node.querySelector(".users-jobs-title").innerHTML = `${name}' jobs:`;
	} else {
		node.querySelector(".users-jobs-title").innerHTML = `${name}'s jobs:`;
	}

	// watched by needs to trigger a pop up including all users watching this one
	buildWatchList(userObj.userId, userObj.userWatchedBy);

	const toAppend = node.querySelector("#users-job-list");
	toAppend.id = `append-${userObj.userId}`;

	createPosts(userObj.userJobs, `append-${userObj.userId}`);
	createWatchForm();

	return node;
}

const buildWatchList = (userId, watchingUsers) => {
	const remove = document.getElementById(`${userId}-watch-popup`)
	if (remove) {
		remove.remove();
	}
	const template = document.getElementById("watch-template");
	const node = template.cloneNode(true);
	node.removeAttribute("id");
	node.id = `${userId}-watch-popup`;
	const blankList = node.querySelector(".watch-list")

	if (watchingUsers.length === 0) {
		const noWatch = document.createTextNode("No one is watching this user");
		blankList.appendChild(noWatch);
	} else {
		addWatches(watchingUsers, blankList);
	}
	document.body.appendChild(node);	
}

// 
const addWatches = (watchingUsers, blankList) => {
	let watchers = [];
	for (let user = 0; user < watchingUsers.length; user++) {
		getName(watchingUsers[user])
			.then((name) => {
				const watcher = name.name;
				watchers.push(watcher);
	
				const temp = document.getElementById("watch-insert");
				const watch = temp.cloneNode(true);
				watch.removeAttribute("id");
					
				watch.querySelector(".c-username").id = `${watchingUsers[user]}-c-username`;
				watch.querySelector(".c-username").innerText = watcher;
	
				blankList.appendChild(watch);
			})
			.catch((err) => console.error(err));
	}
}

// gets the name given a user
const getName = (userId) => {
	return getUser(userId)
		.then((data) => {
			return Promise.resolve(data);
		})
		.catch((err) => {
			return console.error(err);
		})
}

// assign buttons to id
const idBtn = (node, userId) => {
	node.querySelector("#profile-watch-user-btn").id = `${userId}-profile-watch-user-btn`;
	node.querySelector("#profile-watched-by-btn").id = `${userId}-profile-watched-by-btn`;
}

const clear = () => {
	const blankProfile = document.getElementById("blank-profile");
	while (blankProfile.firstChild) {
		blankProfile.removeChild(blankProfile.lastChild);
	}
}

// updates based on user interaction with feed
export const updateProfileFeed = (post, postId) => {
	
	const userC = post.querySelector(".c-username");

	const userId = userC.id.replace("-c-username", "");

	getUser(userId)
		.then((data) => {
			const name = userObj.userName;
			node.removeAttribute("class");
			node.querySelector(".profile-pic").src = userObj.userImg;
			node.querySelector("#profile-user-name").innerHTML = name;
			node.querySelector("#profile-user-id").innerHTML = userObj.userId;
			node.querySelector("#profile-user-email").innerHTML = userObj.userEmail;

			const postObj = data.jobs.find((job) => job.id === postId);
			const likes = postObj.likes;
			const comments = postObj.comments;

			const likeNum = post.querySelector(".view-likes-btn");
			const commNum = post.querySelector(".view-comms-btn");

			addLikes(postId, likes, likeNum);
			addComments(postId, comments, commNum);
		})
		.catch((err) => console.error(err));
}

// create watch form popup
export const createWatchForm = (userId) => {
	const template = document.getElementById("watch-form-template");
	const node = template.cloneNode(true);
	node.id = `${userId}-watch`;
	node.querySelector(".watch-now-btn").id = `${userId}-watch-now-btn`;
	document.body.appendChild(node);
}

// check for updated details from a user
export const checkUpdate = (userId) => {
	const form = document.getElementById("update");
	let emailText = "";
	let passText = "";
	let nameText = "";
	let img = "";
	let body = {
		email: emailText || undefined,
		password: passText || undefined,
		name: nameText || undefined,
		image: img || undefined
	}

	const email = form.querySelector(".email-input");
	if (email) {
		emailText = email.innerText;
	}
	const pass = form.querySelector(".password-input");
	if (pass) {
		passText = pass.innerText;
	}
	const name = form.querySelector(".name-input");
	if (name) {
		nameText = name.innerText;
	}
	const file = document.querySelector('input[type="file"]').files[0];

	if (emailText !== undefined || passText !== undefined || nameText !== undefined || img) {
		if (file) {
			return fileToDataUrl(file)
				.then((data) => {
					body.image = data;
					console.log(body);
					putUpdate(body, userId);
				})
				.catch((err) => console.error(err));
			}
	} else {
		return "empty";
	}
}

const putUpdate = (body, userId) => {
	apiCall("/user", "PUT", body)
	.then((data) => {
		updateProfile(userId);
		})
		.catch((err) => console.error(err));
}

export const checkWatch = (btn, userId) => {
	// find email
	const yourId = localStorage.getItem("userId");
	const details = document.getElementById(`${yourId}-profile`);
	const email = details.querySelector(".profile-user-email").innerText;
	if (btn.innerHTML === "watch user") {
		const body = {
			email: email,
			turnon: true
		}

		return updateWatch(body, userId)
			.then((res) => {
				return res;
		})
		.catch((err) => console.error(err));
	}
	else if (btn.innerHTML === "watch user") {
		const body = {
			email: email,
			turnon: false
		}

		return updateWatch(body, userId)
			.then((data) => {
				return data
			})
			.catch((err) => console.error(err));
	}
}

const updateWatch = (body, userId) => {
	return apiCall("/user/watch", "PUT", body)
		.then((data) => {
			updateProfile(userId);
			return data;
		})
		.catch((err) => console.error(err));
}

export const updateProfile = (userId) => {
	const profile = document.getElementById(`${userId}-profile`);
	
	return getUser(userId)
		.then((data) => {
			profile.querySelector(".profile-user-email").innerText = data.email;
			profile.querySelector(".profile-user-name").innerText = data.name;
			profile.querySelector(".profile-pic").src = data.image;
			"<b>data.usersWhoWatchMeUserIds.length<\b> follower"
			const num = data.usersWhoWatchMeUserIds.length;
			if (num === 1) {
				profile.querySelector(".profile-watched-by-btn").innerHTML = `<b>${data.usersWhoWatchMeUserIds.length}</b> watcher`;
			} else {
				profile.querySelector(".profile-watched-by-btn").innerHTML = `<b>${data.usersWhoWatchMeUserIds.length}</b> watchers`;
			}
			buildWatchList(userId, data.usersWhoWatchMeUserIds);
		})
		.catch((err) => console.error(err));
}

export const newProfile = (userId) => {
	newUserProfile(userId);
}

const checkWatchEmail = (email) => {
	// check via get user or profile if already watching
	console.log(email);
}