create table app_users (
    id bigserial primary key,
    name varchar(120) not null,
    email varchar(180) not null unique,
    password_hash varchar(255) not null,
    created_at timestamp not null default now()
);

create table course_categories (
    id bigserial primary key,
    slug varchar(80) not null unique,
    title varchar(120) not null,
    level varchar(40) not null,
    description text not null
);

create table lessons (
    id bigserial primary key,
    category_id bigint not null references course_categories(id) on delete cascade,
    title varchar(180) not null,
    description text not null,
    youtube_embed_url varchar(500) not null,
    duration_minutes integer not null,
    sort_order integer not null
);

create table lesson_progress (
    id bigserial primary key,
    user_id bigint not null references app_users(id) on delete cascade,
    lesson_id bigint not null references lessons(id) on delete cascade,
    completed_at timestamp not null default now(),
    unique (user_id, lesson_id)
);

create table writing_checks (
    id bigserial primary key,
    user_id bigint not null references app_users(id) on delete cascade,
    title varchar(160) not null,
    original_text text not null,
    corrected_text text not null,
    grammar_notes text not null,
    recommendations text not null,
    created_at timestamp not null default now()
);

create table dialogue_sessions (
    id bigserial primary key,
    user_id bigint not null references app_users(id) on delete cascade,
    scenario varchar(500) not null,
    title varchar(180) not null,
    created_at timestamp not null default now()
);

create table dialogue_messages (
    id bigserial primary key,
    session_id bigint not null references dialogue_sessions(id) on delete cascade,
    sender varchar(20) not null,
    content text not null,
    created_at timestamp not null default now()
);

create table ready_dialogues (
    id bigserial primary key,
    scenario varchar(80) not null,
    level varchar(40) not null,
    title varchar(160) not null,
    dialogue text not null,
    translation text not null,
    key_phrases text not null,
    task text not null
);

create table flashcard_decks (
    id bigserial primary key,
    slug varchar(80) not null unique,
    title varchar(140) not null,
    level varchar(40) not null,
    description text not null
);

create table flashcards (
    id bigserial primary key,
    deck_id bigint not null references flashcard_decks(id) on delete cascade,
    term varchar(120) not null,
    definition varchar(255) not null,
    example text not null
);

create table flashcard_reviews (
    id bigserial primary key,
    user_id bigint not null references app_users(id) on delete cascade,
    flashcard_id bigint not null references flashcards(id) on delete cascade,
    status varchar(20) not null,
    reviewed_at timestamp not null default now(),
    unique (user_id, flashcard_id)
);
