import { 
	apiCall,
	findElem,
	appendHelper,
	fileToDataUrl
} from "./helpers.js";

import {
	getUser, updateProfileFeed
} from "./profile.js";

// uses GET to return details of first 5 posts of watched users
export const getFeed = () => {
	let allPosts = [];
	let startIdx = 0;

	return getNextPost(allPosts, startIdx);
}

// get posts based on start index recursively
const getNextPost = (allPosts, startIdx) => {
	return apiCall("/job/feed", "GET", `start=${startIdx}`)
	.then(posts => {
		// base case
		if (posts.length === 0) {
			return allPosts;
		} else {
			allPosts.push(...posts);
			startIdx += posts.length;
			return getNextPost(allPosts, startIdx);
		}
	})
	.catch(err => {
		return console.error(err)
	});
}

// need a function that displays all necessary details in a post-container
// uses JS to dynamically insert post into feed
export const createPosts = (allPosts, appendSrc) => {
	// convert into details needed for post first
	let postObj = {
		postId: "",
		username: "",
		byUser: "",
		timestamp: "",
		img: "",
		jobTitle: "",
		jobStart: "",
		jobDesc: "",
		likes: "",
		comments: ""
	}
	allPosts.forEach((post) => {
		getUser(post.creatorId)
			.then((data) => {
				// using post and data (user info) details,
				const postId = post.id;
				const username = data.name;
				const byUser = post.creatorId;
				const timestamp = convertTimestamp(post.createdAt);
				const img = post.image;
				const jobTitle = post.title;
				const jobStart = convertDate(new Date(post.start));
				const jobDesc = post.description;
				const likes = post.likes;
				const comments = post.comments;

				postObj = {
					postId: postId,
					username: username,
					byUser: byUser,
					timestamp: timestamp,
					img: img,
					jobTitle: jobTitle,
					jobStart: `${jobStart}`,
					jobDesc: jobDesc,
					likes: likes,
					comments: comments
				}

				// start dynamically inserting posts
				const newPost = displayPost(postObj);
				appendHelper(newPost, appendSrc);
			})
			.catch(err => {
				return console.error(err)
			});
	});
}

// checks whether a post is within a day
// adjusting posting time comment based on how long ago post was created
const convertTimestamp = (postTime) => {
	const postTimeObj = new Date(postTime)
	const curr = new Date();
	const timeDiff = Math.floor((curr - postTimeObj) / 60000); // in minutes

	// 1440: mins in 24hrs
	if (timeDiff > 1440) {
		return convertDate(postTimeObj);
	} else {
		const postedHours = Math.floor(timeDiff / 60);
		const postedMins = (timeDiff % 60);
		return `Posted ${postedHours} hours and ${postedMins} minutes ago`;
	}
}

// converts date to DDMMYYYY
const convertDate = (dateObj) => {
	const day = String(dateObj.getDate()).padStart(2, '0');
	const month = String(dateObj.getMonth() + 1).padStart(2, '0');
	const year = dateObj.getFullYear();
	const date = `${day}-${month}-${year}`;
	return date;
}

// displays post, adding all necessary like and comment attributes

// returns a node!!!
export const displayPost = (postObj) => {
	const template = document.getElementById("post-template");
	const node = template.cloneNode(true);
	node.removeAttribute("id");
	const postId = postObj.postId;
	node.id = postId;
	assignPostId(node, postId, postObj.byUser);

	node.id = `${postObj.postId}`;
	node.querySelector(".c-username").innerText = postObj.username;
	node.querySelector(".post-time").innerText= postObj.timestamp;
	node.querySelector(".job-title").innerText = postObj.jobTitle;
	node.querySelector(".job-start").innerText = postObj.jobStart;
	node.querySelector(".job-desc").innerText = postObj.jobDesc;
	node.querySelector(".post-img-ref").src = postObj.img;

	const likeNum = node.querySelector(".view-likes-btn");
	const commNum = node.querySelector(".view-comms-btn");

	// addIdClass (postObj.postId, node);
	addLikes(postObj.postId, postObj.likes, likeNum);
	addComments(postObj.postId, postObj.comments, commNum);
	
	if (document.getElementById("page-feed").classList.contains("first-load")) {
		likedBefore(postObj.likes, node);
	}

	return node;
}

const assignPostId = (node, postId, byUser) => {
	node.querySelector(".c-username").id = `${byUser}-c-username`;
	node.querySelector(".post-time").id = `${postId}-post-time`;
	node.querySelector(".job-title").id = `${postId}-job-title`;
	node.querySelector(".job-start").id = `${postId}-job-start`;
	node.querySelector(".job-desc").id = `${postId}-job-desc`;
	node.querySelector(".post-img-ref").id = `${postId}-post-img-ref`;
	node.querySelector(".like-btn").id = `${postId}-like-btn`;
	node.querySelector(".comm-btn").id = `${postId}-comm-btn`;
	node.querySelector(".watch-btn").id = `${postId}-watch-btn`;
	node.querySelector(".view-likes-btn").id = `${postId}-view-likes-btn`;
	node.querySelector(".view-comms-btn").id = `${postId}-view-comms-btn`;
}

// adds likes into a modal
// or updates them based on user interaction
export const addLikes = (postId, likes, likeNum) => {
	const remove = document.getElementById(`${postId}-likes-popup`)
	if (remove) {
		remove.remove();
	}

	likeNum.innerHTML = likes.length;
	
	let likedBy = []

	likes.forEach((like) => {
		const userObj = {
			byUserName: like.userName,
			byUserId: like.userId
		}
		likedBy.push(userObj);
	})
	
	const template = document.getElementById("likes-template");
	const node = template.cloneNode(true);
	node.removeAttribute("id");
	node.id = `${postId}-likes-popup`;
	const blankList = node.querySelector(".liked-list")

	if (likedBy.length === 0) {
		const noLikes = document.createTextNode("No one has liked this post");
		blankList.appendChild(noLikes);
	} else {
		likedBy.forEach((user) => {
			const temp = document.getElementById("liked-by-template");
			const like = temp.cloneNode(true);
			like.removeAttribute("id");

			const likedById = user.byUserId;
			like.id = `${postId}-l-${likedById}`;
			
			like.querySelector(".c-username").id = `${likedById}-c-username`;
			like.querySelector(".c-username").innerText = user.byUserName;

			blankList.appendChild(like);
		})
	}
	document.body.appendChild(node);
}

// adds comments into a modal
// or updates them based on user interaction
export const addComments = (postId, comments, commNum) => {
	const remove = document.getElementById(`${postId}-comms-popup`)
	if (remove) {
		remove.remove();
	}

	commNum.innerHTML = comments.length;

	const template = document.getElementById("comms-template");
	const node = template.cloneNode(true);
	node.removeAttribute("id");
	node.id = `${postId}-comms-popup`;
	const blankList = node.querySelector(".comment-list")

	// change id of comment buttons
	node.querySelector(".send-comm-btn").id = `${postId}-send-comm-btn`;
	node.querySelector(".comment-box").id = `${postId}-comment-box`;

	if (comments.length === 0) {
		const noComms = document.createTextNode("No one has commented on this post");
		blankList.appendChild(noComms);
	} else {
		comments.forEach((user) => {
			// using comment template
			// CHECKKKKK! !!!!!!!!!!
			const temp = document.getElementById("comment-template");
			const comm = temp.cloneNode(true);
			comm.removeAttribute("id");
			const commenterId = user.userId;
			comm.id = `${postId}-c-${commenterId}`;
			
			comm.querySelector(".c-username").id = `${commenterId}-c-username`;
			comm.querySelector(".c-username").innerText = user.userName;

			comm.querySelector(".comment-text").innerText = user.comment;

			blankList.appendChild(comm);
		})
	}
	document.body.appendChild(node);
}

const likedBefore = (likes, node) => {
	const user = localStorage.getItem("userId");
	likes.forEach((item) => {
		if (`${item.userId}` === `${user}`) {
			node.querySelector(".like-btn").classList.remove("not-liked");
			node.querySelector(".like-btn").classList.add("liked");
		}
	})
}

// check like, using the putLike function to like/unlike
// and changing the id to change the properties (colour) of the button once clicked
// check like, using the putLike function to like/unlike
// and changing the id to change the properties (colour) of the button
// once clicked
export const checkLike = (post) => {
	const postId = post.id;
	let likeObj = {
		id: "",
		turnon: ""
	}
	// const likeBtn = findElem(postId, "like-btn");
	const btn = post.querySelector(".like-btn");

	// for button that's already liked,
	if (btn.classList.contains("liked")) {
		likeObj = {
			id: postId,
			turnon: false
		}
		putLike(likeObj)
			.then((data) => {
				update(post, postId);
				btn.classList.remove("liked");
				btn.classList.add("not-liked");
				return data;
			})
			
		return;
	} else {
		likeObj = {
			id: postId,
			turnon: true
		}
		return putLike(likeObj)
			.then((data) => {
				update(post, postId);
				btn.classList.remove("not-liked");
				btn.classList.add("liked");
				return data;
			}
		)}
	}
	
	// for button that has just been liked,


export const putLike = (likeObj) => {
	return apiCall("/job/like", "PUT", likeObj)
		.then((data) => {
			return data;
		})
		.catch((err) => {
			return console.error(err)
		});
}

export const update = (post, postId) => {
	const activeElem = document.getElementsByClassName("active");
	// console.log(test);
	const arr = Array.from(activeElem);
	console.log(arr[0]);
	const activePage = arr[0].id.replace("page-", "");
	if (activePage === "feed") {
		updateFeed(post, postId);
	}
	if (activePage === "profile") {
		updateProfileFeed(post, postId);
	}
}

// updates based on user interaction
const updateFeed = (post, postId) => {
	getFeed().then((allPosts) => {
		const updatePost = allPosts.find((post) => post.id === postId);
		const likes = updatePost.likes;
		const comments = updatePost.comments;

		const likeNum = post.querySelector(".view-likes-btn");
		const commNum = post.querySelector(".view-comms-btn");

		addLikes(postId, likes, likeNum);
		addComments(postId, comments, commNum);

		if (document.getElementById("page-feed").classList.contains("first-load")) {
			document.getElementById("page-feed").classList.remove("first-load");
		}
	})
	.catch((err) => console.error(err));
}

// PUT a comment, based on event listeners
export const sendComment = (postId, text) => {
	if (text === "" || !text) {
		return;
	}

	const commObj = {
		id: postId,
		comment: text
	}
	return apiCall("/job/comment", "POST", commObj)
		.then((data) => {
			update(postId);
			return data;
		})
		.catch((err) => {
			return console.error(err);
		})
}

// create job
export const createJob = (title, dateStr, file, desc) => {
	// check for valid inputs
	const date = getDate(dateStr);c
	const year = 2024;
	const tooOld = new Date(`${year}-01-01`);
	if (title === "" || desc === "" || !file || date < tooOld) {
		return "invalid";
	}

	return fileToDataUrl(file)
		.then((data) => {
			image = data;

			const body = {
				title: title,
				date: date,
				image: image,
				description: desc
			}
			
			putJob(body);
		})
		.catch((err) => console.error(err));
}

// put JOB to server
const putJob = (body) => {
	return putJob("/job", "PUT", body)
		.then((data) => {
			updateProfileFeed(data);
			return data;
		})
		.catch((err) => console.error(err));
}