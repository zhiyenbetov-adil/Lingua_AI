package com.linguaai.content;

import com.linguaai.auth.AuthService;
import com.linguaai.user.AppUser;
import com.linguaai.user.AppUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final CourseCategoryRepository categories;
    private final LessonRepository lessons;
    private final FlashcardDeckRepository decks;
    private final FlashcardRepository flashcards;
    private final ReadyDialogueRepository readyDialogues;

    @Override
    @Transactional
    public void run(String... args) {
        seedDemoUser();
        if (categories.count() == 0) {
            seedCourses();
        }
        if (decks.count() == 0) {
            seedFlashcards();
        }
        if (readyDialogues.count() == 0) {
            seedReadyDialogues();
        }
    }

    private void seedDemoUser() {
        users.findByEmail(AuthService.DEMO_EMAIL)
                .orElseGet(() -> users.save(new AppUser("Demo Student", AuthService.DEMO_EMAIL,
                        passwordEncoder.encode(AuthService.DEMO_PASSWORD), "elephant-blue")));
    }

    private void seedCourses() {
        CourseCategory beginner = categories.save(new CourseCategory("beginner", "Beginner English", "Beginner",
                "Short lessons for first everyday phrases and confidence."));
        CourseCategory elementary = categories.save(new CourseCategory("elementary", "Elementary English", "Elementary",
                "Core grammar, speaking patterns and simple listening routines."));
        CourseCategory a1 = categories.save(new CourseCategory("a1", "A1 Daily English", "A1",
                "Practical themes: food, travel, home, shopping and introductions."));
        CourseCategory a2 = categories.save(new CourseCategory("a2", "A2 Practical English", "A2",
                "Longer phrases, opinions, plans and natural everyday conversations."));

        lessons.save(new Lesson(beginner, "Start speaking in simple sentences",
                "Basic phrases and first sentence patterns for confident starts.",
                "https://www.youtube.com/embed/juKd26qkNAw", 12, 1));
        lessons.save(new Lesson(beginner, "Common greetings and introductions",
                "Practice hello, names, countries and simple questions.",
                "https://www.youtube.com/embed/ohJCdihPWqc", 10, 2));
        lessons.save(new Lesson(elementary, "Present Simple in daily routines",
                "Learn how to talk about habits, work, study and free time.",
                "https://www.youtube.com/embed/L9AWrJnhsRI", 14, 1));
        lessons.save(new Lesson(elementary, "Questions for everyday conversation",
                "Useful question forms for speaking with confidence.",
                "https://www.youtube.com/embed/ZXkT0x5CbJo", 11, 2));
        lessons.save(new Lesson(a1, "At the restaurant",
                "Food vocabulary and ordering phrases for cafe and restaurant situations.",
                "https://www.youtube.com/embed/bgfdqVmVjfk", 9, 1));
        lessons.save(new Lesson(a1, "Shopping phrases",
                "Ask prices, sizes, colors and simple recommendations.",
                "https://www.youtube.com/embed/QvItM0s5Z8I", 8, 2));
        lessons.save(new Lesson(a2, "Talking about plans",
                "Use going to and future phrases for plans and invitations.",
                "https://www.youtube.com/embed/HTiT63K0KMo", 13, 1));
        lessons.save(new Lesson(a2, "Giving opinions politely",
                "Learn simple phrases to agree, disagree and explain your opinion.",
                "https://www.youtube.com/embed/9dF2xZ8DK2s", 10, 2));
    }

    private void seedFlashcards() {
        FlashcardDeck restaurant = decks.save(new FlashcardDeck("restaurant-basics", "Restaurant Basics", "A1",
                "Words and phrases for ordering food."));
        flashcards.save(new Flashcard(restaurant, "menu", "a list of food and drinks", "Could I see the menu, please?"));
        flashcards.save(new Flashcard(restaurant, "bill", "the paper that shows what you must pay", "Can we have the bill, please?"));
        flashcards.save(new Flashcard(restaurant, "starter", "a small dish before the main meal", "I would like a soup as a starter."));

        FlashcardDeck travel = decks.save(new FlashcardDeck("travel-starter", "Travel Starter", "A1-A2",
                "Simple words for airport and hotel conversations."));
        flashcards.save(new Flashcard(travel, "boarding pass", "a document that lets you enter a plane", "Here is my boarding pass."));
        flashcards.save(new Flashcard(travel, "reservation", "a booking for a room, table or ticket", "I have a reservation."));
        flashcards.save(new Flashcard(travel, "luggage", "bags you take when you travel", "My luggage is very heavy."));
    }

    private void seedReadyDialogues() {
        readyDialogues.save(new ReadyDialogue("Restaurant", "A1", "Ordering lunch",
                "Waiter: Hello! What would you like?\nGuest: I would like chicken soup, please.\nWaiter: Anything to drink?\nGuest: Water, please.",
                "Официант: Здравствуйте! Что бы вы хотели?\nГость: Я бы хотел куриный суп, пожалуйста.\nОфициант: Что-нибудь пить?\nГость: Воду, пожалуйста.",
                "I would like..., Anything to drink?, Water, please.",
                "Replace chicken soup with your favorite food and read the dialogue aloud."));
        readyDialogues.save(new ReadyDialogue("Hotel", "A2", "Checking in",
                "Receptionist: Good evening. Do you have a reservation?\nGuest: Yes, under the name Aliyev.\nReceptionist: May I see your passport?\nGuest: Of course. Here it is.",
                "Администратор: Добрый вечер. У вас есть бронь?\nГость: Да, на имя Алиев.\nАдминистратор: Можно ваш паспорт?\nГость: Конечно. Вот он.",
                "Do you have a reservation?, under the name..., May I see...?",
                "Write two new lines where the guest asks about breakfast time."));
    }
}
