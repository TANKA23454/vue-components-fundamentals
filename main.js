const { createApp, ref, defineComponent } = Vue;

// --------------------------------------------------------------
// 1. КОМПОНЕНТ "GitHubUser" (Задание 1)
// --------------------------------------------------------------
// Компонент отвечает за ввод имени пользователя и запрос данных.
// Он принимает prop 'username' и генерирует событие 'fetch-user'.
const GitHubUser = defineComponent({
    name: 'GitHubUser',
    props: {
        username: {
            type: String,
            required: true,
            default: ''
        }
    },
    emits: ['fetch-user'],
    template: `
    <div class="search-area">
      <input 
        type="text" 
        v-model="localUsername" 
        placeholder="Введите логин GitHub..."
        @keyup.enter="handleFetch"
      />
      <button @click="handleFetch" :disabled="!localUsername.trim()">
        Загрузить профиль
      </button>
    </div>
  `,
    data() {
        return {
            localUsername: this.username
        };
    },
    methods: {
        handleFetch() {
            if (this.localUsername.trim()) {
                // Отправляем событие родителю с именем пользователя
                this.$emit('fetch-user', this.localUsername.trim());
            }
        }
    }
});

// --------------------------------------------------------------
// 2. КОМПОНЕНТ "NotificationMessage" (Задание 2)
// --------------------------------------------------------------
// Компонент отображает уведомление с разными стилями.
// Принимает props 'message' и 'type' и генерирует событие 'close'.
const NotificationMessage = defineComponent({
    name: 'NotificationMessage',
    props: {
        message: {
            type: String,
            required: true,
            default: 'Это уведомление'
        },
        type: {
            type: String,
            validator(value) {
                return ['success', 'warning', 'error'].includes(value);
            },
            default: 'info'
        }
    },
    emits: ['close'],
    template: `
    <div class="notification" :class="type" role="alert">
      <span class="notification-message">{{ message }}</span>
      <button @click="$emit('close')" class="close-btn">&times;</button>
    </div>
  `
});

// --------------------------------------------------------------
// 3. КОРНЕВОЙ КОМПОНЕНТ ПРИЛОЖЕНИЯ
// --------------------------------------------------------------
const app = createApp({
    setup() {
        // Состояние для задания 1 (GitHub)
        const username = ref('');
        const userData = ref(null);
        const errorMessage = ref('');

        // Состояние для задания 2 (Notification)
        const showNotification = ref(false);
        const notificationMessage = ref('');
        const notificationType = ref('success');

        // --- Логика для GitHub компонента ---
        const fetchUser = async (login) => {
            username.value = login;
            userData.value = null;
            errorMessage.value = '';

            try {
                const response = await fetch(`https://api.github.com/users/${login}`);
                if (!response.ok) {
                    throw new Error(`Пользователь "${login}" не найден.`);
                }
                const data = await response.json();
                userData.value = data;
            } catch (error) {
                errorMessage.value = error.message;
                console.error('Ошибка загрузки профиля:', error);
            }
        };

        // --- Логика для Notification компонента ---
        const triggerNotification = (type) => {
            const messages = {
                success: '✅ Операция выполнена успешно!',
                warning: '⚠️ Внимание! Проверьте введённые данные.',
                error: '❌ Произошла ошибка. Попробуйте снова.'
            };
            notificationMessage.value = messages[type] || 'Уведомление';
            notificationType.value = type;
            showNotification.value = true;

            // Автоматическое закрытие через 3 секунды
            clearTimeout(window.notificationTimeout);
            window.notificationTimeout = setTimeout(() => {
                showNotification.value = false;
            }, 3000);
        };

        const closeNotification = () => {
            showNotification.value = false;
            clearTimeout(window.notificationTimeout);
        };

        return {
            username,
            userData,
            errorMessage,
            fetchUser,
            showNotification,
            notificationMessage,
            notificationType,
            triggerNotification,
            closeNotification
        };
    }
});

// Регистрация компонентов глобально (или локально)
app.component('github-user', GitHubUser);
app.component('notification-message', NotificationMessage);

// Монтируем приложение
app.mount('#app');