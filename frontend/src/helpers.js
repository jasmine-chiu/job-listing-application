/**
 * Given a js file object representing a jpg or png image, such as one taken
 * from a html file input element, return a promise which resolves to the file
 * data as a data url.
 * More info:
 *   https://developer.mozilla.org/en-US/docs/Web/API/File
 *   https://developer.mozilla.org/en-US/docs/Web/API/FileReader
 *   https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/Data_URIs
 * 
 * Example Usage:
 *   const file = document.querySelector('input[type="file"]').files[0];
 *   console.log(fileToDataUrl(file));
 * @param {File} file The file to be read.
 * @return {Promise<string>} Promise which resolves to the file as a data url.
 */

export function fileToDataUrl(file) {
	const validFileTypes = [ 'image/jpeg', 'image/png', 'image/jpg' ]
	const valid = validFileTypes.find(type => type === file.type);
	// Bad data, let's walk away.
	if (!valid) {
		throw Error('provided file is not a png, jpg or jpeg image.');
	}
	
	const reader = new FileReader();
	const dataUrlPromise = new Promise((resolve,reject) => {
		reader.onerror = reject;
		reader.onload = () => resolve(reader.result);
	});
	reader.readAsDataURL(file);
	return dataUrlPromise;
}

export const apiCall = (path, method, body) => {
	const baseUrl = "http://localhost:5005"
	let fetchProm;	
	let headers;
	const token = localStorage.getItem("token");

	if (token) {
		headers = {
			'Content-Type': 'application/json',	
			'Authorization': `Bearer ${token}`
		}
	} else if (!token) {
		headers = { 'Content-Type': 'application/json' }	
	}
	if (method === "POST" || method === "PUT") {
		console.log("BEING PUT/POST");
		fetchProm = fetch(`${baseUrl}${path}`, {
			method: method,	
			headers: headers,
			body: JSON.stringify(body)
		})
	} else {
		fetchProm = fetch(`${baseUrl}${path}?${body}`, {
			method: method,	
			headers: headers
		})
	}

	return fetchProm.then(res => res.json())
	.then((data) => {
		if (data.error) {	
			throw new Error(data.error);
		}
		return data;
	})
}

export const findElem = (postId, elemId) => {
	const elems = document.getElementsByClassName(`${postId}`);
	const elem = Array.from(elems).find(elem => elem.id === elemId);
	return elem;
}

export const checkText = (text) => {
	if (text === "" || text.trim().length === 0) {
		return false;
	}
	return true;
}

//// SAVE ME
export const initialiseLikes = (user) => {
	const likedPosts = likedPostArr(user);
	console.log(likedPosts);
}

const likedPostArr = (user) => {
	let likedPosts = [];
	return getFeed()
		.then((allPosts) => {
			Array.from(allPosts).forEach((post) => {
				const like = post.likes;
				const postId = post.id;

				like.forEach((like) => {
					if (like.userId === user) {
						likedPosts.push(postId);
					}
				})
			})
		})
		.then((done) => {
			likedPosts.forEach((post) => {
				startLikeBtn(post);
				console.log(post);
			})

			return done;
		})
		.catch((err) => console.error(err));

}

const startLikeBtn = (postId) => {
	const likeBtn = findElem(postId, "like-btn");
	likeBtn.id = "liked-btn";
}

export const appendHelper = (node, blankId) => {
	const blank = document.getElementById(blankId);
	return blank.appendChild(node);
}

export const showPopup = (elemId) => {
	toggle("go-away");
	const popup = new bootstrap.Modal(document.getElementById(elemId));
	if (!popup) {
		return;
	}
	document.getElementById(elemId).classList.add("go-away");
	popup.show();	
}

export const toggle = (className) => {
	const clean = document.getElementsByClassName(className);
	Array.from(clean).forEach((elem) => {
		elem.classList.remove(className);
	})
}

export const activePageHTML = () => {
	const elem = document.getElementsByClassName("active");
	const arr = Array.from(elem);
	return arr[0];
}

export const shooModal = () => {
	const modal = document.body.querySelector(".go-away");
	if (modal) {
		modal.classList.remove("go-away");
		modal.setAttribute("style", "display: none");
		document.querySelectorAll(".modal-backdrop").forEach(backdrop => backdrop.remove());
	}
}