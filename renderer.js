// renderer.js

import * as THREE from './libs/three.module.js';
import { GLTFLoader } from './libs/GLTFLoader.js';
import axios from 'https://cdn.jsdelivr.net/npm/axios@1.4.0/dist/esm/axios.min.js';

const chat = document.getElementById('chat');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const canvas = document.getElementById('drex-canvas');

let scene, camera, renderer, mixer, model;
const clock = new THREE.Clock();

function initThree() {
  scene = new THREE.Scene();

  // DEBUG: axes helper (optional)
  const axesHelper = new THREE.AxesHelper(5);
  scene.add(axesHelper);

  camera = new THREE.PerspectiveCamera(
    45,
    canvas.clientWidth / canvas.clientHeight,
    0.1,
    1000
  );
  camera.position.set(0, 1, 3);

  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setClearColor(0x000000, 0); // transparent background

  const light = new THREE.HemisphereLight(0xffffff, 0x444444);
  light.position.set(0, 1, 0);
  scene.add(light);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(0, 5, 5);
  scene.add(directionalLight);

  const loader = new GLTFLoader();
  loader.load(
    './drex_idle_tail_blink.glb',
    function (gltf) {
      model = gltf.scene;
      scene.add(model);

      mixer = new THREE.AnimationMixer(model);
      gltf.animations.forEach((clip) => {
        mixer.clipAction(clip).play();
      });

      animate();
    },
    undefined,
    function (error) {
      console.error('❌ Error loading model:', error);
    }
  );
}

function resizeRendererToDisplaySize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== width || canvas.height !== height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
}

function animate() {
  requestAnimationFrame(animate);
  resizeRendererToDisplaySize();
  if (mixer) mixer.update(clock.getDelta());
  renderer.render(scene, camera);
}

function appendMessage(text, sender) {
  const msgDiv = document.createElement('div');
  msgDiv.className = 'message ' + sender;
  msgDiv.textContent = text;
  chat.appendChild(msgDiv);
  chat.scrollTop = chat.scrollHeight;
}

async function sendMessage(text = null) {
  const inputText = text || userInput.value.trim();
  if (!inputText) return;

  appendMessage(inputText, 'user');
  userInput.value = '';

  try {
    const response = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
      sender: 'user',
      message: inputText,
    });

    if (response.data.length === 0) {
      handleDrexReply('Drex nem értette, próbáld újra.');
      clearAnimations();
    } else {
      for (const msg of response.data) {
        if (msg.text) handleDrexReply(msg.text);
        if (msg.customData?.animation_command) {
          triggerAnimation(msg.customData.animation_command);
        } else if (msg.text) {
          triggerAnimation(msg.text);
        }
      }
    }
  } catch (err) {
    handleDrexReply('Hiba a szerverrel való kommunikációban.');
    clearAnimations();
  }
}

function handleDrexReply(text) {
  appendMessage(text, 'drex');
  speakText(text);
}

function speakText(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'hu-HU';
    window.speechSynthesis.speak(utter);
  }
}

function triggerAnimation(command) {
  if (!command) return;
  command = command.toLowerCase();
  if (mixer) mixer.stopAllAction();

  if (model && mixer) {
    const clip = mixer._actions.find((action) =>
      action._clip.name.toLowerCase().includes(command)
    );

    if (clip) {
      clip.reset();
      clip.play();
    }
  }
}

function clearAnimations() {
  if (mixer) {
    mixer.stopAllAction();
    if (model && mixer) {
      const idleClip = mixer._actions.find((action) =>
        action._clip.name.toLowerCase().includes('idle')
      );
      if (idleClip) idleClip.play();
    }
  }
}

sendBtn.addEventListener('click', () => sendMessage());
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendMessage();
});

initThree();
