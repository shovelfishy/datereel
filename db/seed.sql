BEGIN;

TRUNCATE TABLE messages, conversations, matches, likes, profile_prompts, profile_media, profiles, users RESTART IDENTITY CASCADE;

INSERT INTO users (id, first_name, last_name, birthdate, status) VALUES
  (1001, 'Alex', 'Rivera', '1997-04-11', 'active'),
  (1002, 'Maya', 'Chen', '1998-08-29', 'active'),
  (1003, 'Jordan', 'Wells', '1995-12-03', 'active'),
  (1004, 'Priya', 'Nair', '1996-06-17', 'active'),
  (1005, 'Sam', 'Bennett', '1999-01-09', 'active'),
  (1006, 'Lina', 'Park', '1997-10-05', 'active'),
  (1007, 'Diego', 'Santos', '1994-11-22', 'active'),
  (1008, 'Nora', 'Hughes', '1998-03-14', 'active'),
  (1009, 'Kai', 'Morrison', '1996-09-01', 'active'),
  (1010, 'Rina', 'Patel', '1997-05-24', 'active'),
  (1011, 'Evan', 'Young', '1995-02-16', 'active'),
  (1012, 'Zoe', 'Walker', '1999-07-31', 'active');

INSERT INTO profiles (user_id, city, lat, lng, bio, profile_slug, display_caption, media_type, primary_media_url) VALUES
  (1001, 'San Francisco', 3.1390, 101.6869, 'Runner, coffee nerd, and Sunday market explorer.', 'alex-rivera', 'Looking for someone to split dumplings and playlists with.', 'image', 'https://plus.unsplash.com/premium_photo-1670282393309-70fd7f8eb1ef?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&\ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'),
  (1002, 'San Francisco', 3.1520, 101.7030, 'Product designer who loves museums and awkward dance floors.', 'maya-chen', 'Hot take: breakfast is the best date (I''m an early riser).', 'video', '/fit check.mp4'),
  (1003, 'Boston', 3.1073, 101.6067, 'Climber, reader, trying every ramen spot in town.', 'jordan-wells', 'If your map pins are chaotic, we will get along.', 'image', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80'),
  (1004, 'Los Angeles', 3.0438, 101.5810, 'Startup operator and amateur baker.', 'priya-nair', 'Will trade brownies for good conversation.', 'image', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80'),
  (1005, 'San Diego', 3.0738, 101.5183, 'Photographer chasing golden hour and street food.', 'sam-bennett', 'Show me your favorite hidden spot in the city.', 'image', 'https://plus.unsplash.com/premium_photo-1670282393309-70fd7f8eb1ef?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'),
  (1006, 'San Francisco', 3.1667, 101.7000, 'Engineer who can cook exactly three things very well.', 'lina-park', 'I make elite picnic playlists.', 'image', 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=1200&q=80'),
  (1007, 'Brooklyn', 3.1019, 101.7297, 'Football, film photos, and late-night talks.', 'diego-santos', 'Best date idea: night walk + deep talks.', 'image', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80'),
  (1008, 'New York', 3.1478, 101.6953, 'Bookstore wanderer and ceramic hobbyist.', 'nora-hughes', 'Convince me your coffee order is superior.', 'image', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=80'),
  (1009, 'Santa Clara', 3.1539, 101.7616, 'Guitar, hikes, and sunrise chaser.', 'kai-morrison', 'Looking for spontaneous weekend plans.', 'image', 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80'),
  (1010, 'Santa Cruz', 3.1290, 101.6780, 'Law student, foodie, and karaoke regular.', 'rina-patel', 'I rate first dates by dessert quality.', 'image', 'https://images.unsplash.com/photo-1615899486509-84e2c782b0da?q=80&w=691&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'),
  (1011, 'Mountain View', 3.1701, 101.6520, 'Cycling and analog camera weekends.', 'evan-young', 'I will always pick window seats.', 'image', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80'),
  (1012, 'Austin', 3.1517, 101.6155, 'Illustrator and thrift-store hunter.', 'zoe-walker', 'Let us build a list of tiny adventures.', 'image', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1200&q=80');

INSERT INTO profile_media (user_id, media_type, media_url, position) VALUES
  (1002, 'image', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80', 1),
  (1002, 'video', 'https://videos.pexels.com/video-files/3769033/3769033-hd_1920_1080_25fps.mp4', 2),
  (1004, 'image', 'https://images.unsplash.com/photo-1525130413817-d45c1d127c42?auto=format&fit=crop&w=1200&q=80', 1),
  (1004, 'image', 'https://images.unsplash.com/photo-1546961329-78bef0414d7c?auto=format&fit=crop&w=1200&q=80', 2),
  (1008, 'image', 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?auto=format&fit=crop&w=1200&q=80', 1),
  (1010, 'image', 'https://images.unsplash.com/photo-1516589091380-5d60138dd4a8?auto=format&fit=crop&w=1200&q=80', 1);

INSERT INTO profile_prompts (user_id, prompt_text, answer_text, position) VALUES
  (1002, 'A perfect Sunday looks like', 'Morning walk, matcha, and calling my grandma.', 1),
  (1002, 'I''ll fall for you if', 'You can make me laugh in under 30 seconds.', 2),
  (1003, 'I get way too excited about', 'Finding a new climbing route.', 1),
  (1004, 'The way to win me over is', 'Being kind to waiters and asking good questions.', 1),
  (1005, 'My most controversial opinion', 'Fries should be dipped in ice cream.', 1),
  (1006, 'A random skill I have', 'Naming songs from the first 5 seconds.', 1),
  (1008, 'Two truths and a lie', 'I broke my wrist skating, I hate books, I can throw pottery.', 1),
  (1009, 'My simple pleasures', 'Road trips with no destination.', 1),
  (1010, 'What I''m known for', 'Curating elite food maps.', 1),
  (1012, 'Teach me something about', 'Your favorite place in the city.', 1);

COMMIT;
