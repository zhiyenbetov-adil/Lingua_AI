package com.linguaai.ai;

import com.linguaai.user.AppUser;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface WritingCheckRepository extends JpaRepository<WritingCheck, Long> {
    List<WritingCheck> findTop10ByUserOrderByCreatedAtDesc(AppUser user);

    long countByUser(AppUser user);
}

interface DialogueSessionRepository extends JpaRepository<DialogueSession, Long> {
    long countByUser(AppUser user);
}

interface DialogueMessageRepository extends JpaRepository<DialogueMessage, Long> {
    List<DialogueMessage> findBySessionOrderByCreatedAtAsc(DialogueSession session);
}
