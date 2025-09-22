<template>
  <div class="parent">
    <div v-if="image != ''">
      <p class="previewText">Preview</p>
      <div class="imageParent">
      <img :src="image" class="image" style="" />
      </div>
    </div>
    <!-- input cannot be v-if or else it will have nothing to refrence for the uploadImage-->
    <input id="imageUpload" @change="updateImage" type="file" ref="imageInput" accept="image/png, image/jpeg" />
    <div v-if="image == ''">
      <label for="imageUpload" class="bottombutton">Upload Image</label>
    </div>
    <div v-else>
      <label for="submitButton" class="bottombutton">Submit</label>
      <button id="submitButton" @click="uploadImage">Submit</button>
    </div>
    <p class="problemText">{{ problemText }}</p>
  </div>
</template>

<script setup lang="ts">

const route = useRoute()
const token = route.query["tok"] as string

const image = ref('')
const imageInput = ref<HTMLInputElement | null>(null)

const problemText = ref('')


function updateImage() {
  const file = imageInput.value?.files?.[0]
  if (file) {
    image.value = URL.createObjectURL(file)
  }

}

async function uploadImage() {

  // make form data to submit as
  let form = new FormData()
  // append auth token (grabbed from route params)
  form.append("token", token)
  // append image
  if (imageInput.value && imageInput.value.files && imageInput.value.files[0]) {
    form.append('image', imageInput.value.files[0])
  } else {
    problemText.value = "No image selected."
    return
  }
  const resp = await fetch('/api/upload', {
    method: 'POST',
    body: form
  })

  if (resp?.status !== 200) {
    image.value = ''
    problemText.value = "twas a issue with token. r u supposed to be here?"
  }
    
}

</script>

<style type="css">
body {
  font-family: Arial, Helvetica, sans-serif;
  margin: 0;
}

.parent {
  height: 100vh;
  width: 100vw;
  background-color: #FAF8D4;
  color: #1F271B;
}

.center {
  margin: auto;
  text-align: center;
}


.previewText {
  margin: 0;
  padding-top: 10%;
  padding-bottom: 5%;
  text-align: center;


}

.imageParent {
  width: 220px;                /* Shrink preview box */
  max-width: 90vw;
  aspect-ratio: 575 / 1000;    /* Receipt aspect ratio */
  border: 2px solid #1F271B;
  border-radius: 12px;
  background: white;
  padding: 12px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  overflow: hidden;            /* Trim overflow */
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;           /* Fill and trim to aspect ratio */
  border-radius: 6px;
  background: #f5f5f5;
}

input[type="file"] {
  display: none;
}

button {
  display: none;
}

.bottombutton {
  position: absolute;
  bottom: 25%;
  left: 50%;
  transform: translateX(-50%);
  padding: 20px;
  text-align: center;
  border-radius: 5px;
  background-color: #1F271B;
  color: white;
}

.problemText {
  position:absolute;
  bottom: 50%;
  left:50%;
  transform: translateX(-50%) translateY(-50%);
  text-align: center;
  font-size: xx-large;
  color: red;
}
</style>