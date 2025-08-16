document.addEventListener('DOMContentLoaded', () => {
    // --- Navigation ---
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            const targetPage = document.getElementById(targetId);
            navLinks.forEach(navLink => navLink.classList.remove('active'));
            pages.forEach(page => page.classList.remove('active'));
            link.classList.add('active');
            targetPage.classList.add('active');
        });
    });

    // --- To-Do List ---
    const todoInput = document.getElementById('todo-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const todoList = document.getElementById('todo-list');
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        if (!todoList) return;
        todoList.innerHTML = '';
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<span class="task-text">${task.text}</span><button class="delete-btn" data-index="${index}">Delete</button>`;
            if (task.completed) li.classList.add('completed');
            li.querySelector('.task-text').addEventListener('click', () => {
                tasks[index].completed = !tasks[index].completed;
                saveTasks();
                renderTasks();
            });
            li.querySelector('.delete-btn').addEventListener('click', (e) => {
                tasks.splice(e.target.getAttribute('data-index'), 1);
                saveAlarms();
                renderTasks();
            });
            todoList.appendChild(li);
        });
    }

    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', () => {
            const taskText = todoInput.value.trim();
            if (taskText) {
                tasks.push({ text: taskText, completed: false });
                todoInput.value = '';
                saveTasks();
                renderTasks();
            }
        });
    }
    renderTasks();

    // --- Countdown Timer ---
    const minutesDisplay = document.getElementById('countdown-minutes');
    const secondsDisplay = document.getElementById('countdown-seconds');
    const minutesInput = document.getElementById('minutes-input');
    const secondsInput = document.getElementById('seconds-input');
    const startCountdownBtn = document.getElementById('start-countdown-btn');
    const stopCountdownBtn = document.getElementById('stop-countdown-btn');
    const resetCountdownBtn = document.getElementById('reset-countdown-btn');

    let countdownInterval;
    let timeRemaining = 0;

    function updateCountdownDisplay() {
        if (!minutesDisplay || !secondsDisplay) return;
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        minutesDisplay.textContent = String(minutes).padStart(2, '0');
        secondsDisplay.textContent = String(seconds).padStart(2, '0');
    }

    function playSound() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        if (!audioContext) return;
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    function startCountdown() {
        clearInterval(countdownInterval);
        const minutes = parseInt(minutesInput.value) || 0;
        const seconds = parseInt(secondsInput.value) || 0;
        timeRemaining = (minutes * 60) + seconds;
        if (timeRemaining <= 0) return;
        updateCountdownDisplay();
        countdownInterval = setInterval(() => {
            timeRemaining--;
            updateCountdownDisplay();
            if (timeRemaining <= 0) {
                clearInterval(countdownInterval);
                playSound();
            }
        }, 1000);
    }

    function stopCountdown() {
        clearInterval(countdownInterval);
    }

    function resetCountdown() {
        clearInterval(countdownInterval);
        const minutes = parseInt(minutesInput.value) || 0;
        const seconds = parseInt(secondsInput.value) || 0;
        timeRemaining = (minutes * 60) + seconds;
        updateCountdownDisplay();
    }

    if (startCountdownBtn) {
        startCountdownBtn.addEventListener('click', startCountdown);
        stopCountdownBtn.addEventListener('click', stopCountdown);
        resetCountdownBtn.addEventListener('click', resetCountdown);
    }
    updateCountdownDisplay();

    // --- Alarm Feature ---
    const alarmTimeInput = document.getElementById('alarm-time-input');
    const setAlarmBtn = document.getElementById('set-alarm-btn');
    const alarmList = document.getElementById('alarm-list');

    let alarms = JSON.parse(localStorage.getItem('alarms')) || [];

    function saveAlarms() {
        localStorage.setItem('alarms', JSON.stringify(alarms));
    }

    function renderAlarms() {
        if (!alarmList) return;
        alarmList.innerHTML = '';
        alarms.forEach((alarm, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${alarm.time}</span>
                <button class="delete-alarm-btn" data-index="${index}">Delete</button>
            `;
            li.querySelector('.delete-alarm-btn').addEventListener('click', (e) => {
                alarms.splice(e.target.getAttribute('data-index'), 1);
                saveAlarms();
                renderAlarms();
            });
            alarmList.appendChild(li);
        });
    }

    function checkAlarms() {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        alarms.forEach((alarm, index) => {
            if (alarm.time === currentTime && !alarm.triggered) {
                playSound();
                alarms[index].triggered = true; // Mark as triggered to avoid re-triggering
            }
        });
    }

    if (setAlarmBtn) {
        setAlarmBtn.addEventListener('click', () => {
            const time = alarmTimeInput.value;
            if (time) {
                alarms.push({ time: time, triggered: false });
                saveAlarms();
                renderAlarms();
            }
        });
    }

    setInterval(checkAlarms, 1000);
    renderAlarms();

    // --- Stopwatch Feature ---
    const stopwatchMinutes = document.getElementById('stopwatch-minutes');
    const stopwatchSeconds = document.getElementById('stopwatch-seconds');
    const stopwatchMilliseconds = document.getElementById('stopwatch-milliseconds');
    const startStopwatchBtn = document.getElementById('start-stopwatch-btn');
    const stopStopwatchBtn = document.getElementById('stop-stopwatch-btn');
    const resetStopwatchBtn = document.getElementById('reset-stopwatch-btn');

    let stopwatchInterval;
    let stopwatchTime = 0;

    function updateStopwatchDisplay() {
        if (!stopwatchMinutes) return;
        const minutes = Math.floor(stopwatchTime / 60000);
        const seconds = Math.floor((stopwatchTime % 60000) / 1000);
        const milliseconds = Math.floor((stopwatchTime % 1000) / 10);
        stopwatchMinutes.textContent = String(minutes).padStart(2, '0');
        stopwatchSeconds.textContent = String(seconds).padStart(2, '0');
        stopwatchMilliseconds.textContent = String(milliseconds).padStart(2, '0');
    }

    function startStopwatch() {
        clearInterval(stopwatchInterval);
        const startTime = Date.now() - stopwatchTime;
        stopwatchInterval = setInterval(() => {
            stopwatchTime = Date.now() - startTime;
            updateStopwatchDisplay();
        }, 10);
    }

    function stopStopwatch() {
        clearInterval(stopwatchInterval);
    }

    function resetStopwatch() {
        clearInterval(stopwatchInterval);
        stopwatchTime = 0;
        updateStopwatchDisplay();
    }

    if(startStopwatchBtn) {
        startStopwatchBtn.addEventListener('click', startStopwatch);
        stopStopwatchBtn.addEventListener('click', stopStopwatch);
        resetStopwatchBtn.addEventListener('click', resetStopwatch);
    }
    updateStopwatchDisplay();
});
