import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Match from "@/models/Match";
import HotTake from "@/models/HotTake";
import Comment from "@/models/Comment";
import Prediction from "@/models/Prediction";
import bcrypt from "bcryptjs";

export async function seedDatabase() {
  try {
    await dbConnect();

    // 1. Seed Admin & Users if empty
    const userCount = await User.countDocuments({});
    if (userCount === 0) {
      console.log("Seeding database default users...");

      const hashedAdminPassword = await bcrypt.hash("adminsecure123", 12);
      const hashedUserPassword = await bcrypt.hash("fanpass123", 12);

      // Create Admin
      const admin = await User.create({
        username: "admin_saeed",
        email: "admin@fanwars.in",
        password: hashedAdminPassword,
        favoriteTeam: "Argentina",
        state: "Kerala",
        role: "admin",
        points: 0,
      });

      // Create Mock users with points for instant Leaderboards
      const user1 = await User.create({
        username: "kerala_blaster",
        email: "kerala@fanwars.in",
        password: hashedUserPassword,
        favoriteTeam: "Brazil",
        state: "Kerala",
        points: 75,
        badges: ["Score Genius", "Prediction Master"],
      });

      const user2 = await User.create({
        username: "kolkata_crusader",
        email: "kolkata@fanwars.in",
        password: hashedUserPassword,
        favoriteTeam: "Argentina",
        state: "West Bengal",
        points: 60,
        badges: ["Prediction Master"],
      });

      const user3 = await User.create({
        username: "goan_gaffer",
        email: "goa@fanwars.in",
        password: hashedUserPassword,
        favoriteTeam: "Portugal",
        state: "Goa",
        points: 40,
        badges: [],
      });

      const user4 = await User.create({
        username: "mumbai_maestro",
        email: "mumbai@fanwars.in",
        password: hashedUserPassword,
        favoriteTeam: "Germany",
        state: "Maharashtra",
        points: 55,
        badges: ["Football Analyst"],
      });

      const user5 = await User.create({
        username: "delhi_dynamo",
        email: "delhi@fanwars.in",
        password: hashedUserPassword,
        favoriteTeam: "France",
        state: "Delhi",
        points: 20,
        badges: [],
      });

      // 2. Seed Matches
      console.log("Seeding matches...");
      const matchesData = [
        // Past finished matches to demonstrate points system
        {
          teamA: "Brazil",
          teamB: "Germany",
          kickoffTime: new Date(Date.now() - 24 * 60 * 60 * 1000 * 2), // 2 days ago
          status: "finished",
          resultA: 2,
          resultB: 1,
          stage: "Group Stage",
          logoA: "/logos/brazil.png",
          logoB: "/logos/germany.png",
          thumbnail: "/matches/stadium.png",
        },
        {
          teamA: "Argentina",
          teamB: "France",
          kickoffTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
          status: "finished",
          resultA: 3,
          resultB: 3,
          stage: "Group Stage",
          logoA: "/logos/argentina.png",
          logoB: "/logos/france.png",
          thumbnail: "/matches/stadium.png",
        },
        // Upcoming active matches
        {
          teamA: "Argentina",
          teamB: "Brazil",
          kickoffTime: new Date(Date.now() + 24 * 60 * 60 * 1000 * 3), // in 3 days
          status: "scheduled",
          resultA: null,
          resultB: null,
          stage: "Group Stage",
          logoA: "/logos/argentina.png",
          logoB: "/logos/brazil.png",
          thumbnail: "/matches/arg_br.png",
        },
        {
          teamA: "Germany",
          teamB: "Portugal",
          kickoffTime: new Date(Date.now() + 24 * 60 * 60 * 1000 * 5), // in 5 days
          status: "scheduled",
          resultA: null,
          resultB: null,
          stage: "Group Stage",
          logoA: "/logos/germany.png",
          logoB: "/logos/portugal.png",
          thumbnail: "/matches/por_ger.png",
        },
        {
          teamA: "France",
          teamB: "England",
          kickoffTime: new Date(Date.now() + 24 * 60 * 60 * 1000 * 7), // in 7 days
          status: "scheduled",
          resultA: null,
          resultB: null,
          stage: "Group Stage",
          logoA: "/logos/france.png",
          logoB: "/logos/england.png",
          thumbnail: "/matches/fra_eng.png",
        },
        {
          teamA: "Spain",
          teamB: "Italy",
          kickoffTime: new Date(Date.now() + 24 * 60 * 60 * 1000 * 10), // in 10 days
          status: "scheduled",
          resultA: null,
          resultB: null,
          stage: "Group Stage",
          logoA: "/logos/spain.png",
          logoB: "/logos/italy.png",
          thumbnail: "/matches/stadium.png",
        },
        {
          teamA: "Portugal",
          teamB: "Uruguay",
          kickoffTime: new Date(Date.now() + 24 * 60 * 60 * 1000 * 12), // in 12 days
          status: "scheduled",
          resultA: null,
          resultB: null,
          stage: "Group Stage",
          logoA: "/logos/portugal.png",
          logoB: "/logos/uruguay.png",
          thumbnail: "/matches/stadium.png",
        },
      ];

      const seededMatches = await Match.create(matchesData);

      // Create some past predictions & votes to populate analytics
      const matchFinished1 = seededMatches[0]; // Brazil vs Germany
      const matchFinished2 = seededMatches[1]; // Argentina vs France
      const matchActive = seededMatches[2]; // Argentina vs Brazil

      // Past predictions
      await Prediction.create([
        { userId: user1._id, matchId: matchFinished1._id, predictedWinner: "A", scoreA: 2, scoreB: 1, pointsEarned: 20 },
        { userId: user2._id, matchId: matchFinished1._id, predictedWinner: "draw", scoreA: 1, scoreB: 1, pointsEarned: 0 },
        { userId: user3._id, matchId: matchFinished1._id, predictedWinner: "B", scoreA: 0, scoreB: 2, pointsEarned: 0 },
        { userId: user4._id, matchId: matchFinished1._id, predictedWinner: "A", scoreA: 1, scoreB: 0, pointsEarned: 5 },
        
        { userId: user1._id, matchId: matchFinished2._id, predictedWinner: "A", scoreA: 3, scoreB: 2, pointsEarned: 0 },
        { userId: user2._id, matchId: matchFinished2._id, predictedWinner: "draw", scoreA: 3, scoreB: 3, pointsEarned: 20 },
      ]);

      // Active Comments
      await Comment.create([
        {
          userId: user1._id,
          matchId: matchActive._id,
          content: "Brazil is going to sweep Argentina this time. Vini Jr is in unstoppable form!",
          upvotes: [user3._id, user4._id],
        },
        {
          userId: user2._id,
          matchId: matchActive._id,
          content: "Never doubt Messi. He always shines in the biggest superclassicos.",
          upvotes: [user1._id],
        },
      ]);

      // Hot Takes
      await HotTake.create([
        {
          authorId: user1._id,
          content: "Messi will score 5+ goals in this World Cup.",
          agreeVotes: [user2._id, user3._id],
          disagreeVotes: [user4._id],
          status: "active",
        },
        {
          authorId: user4._id,
          content: "Germany is winning the entire tournament. Underrated squad.",
          agreeVotes: [user3._id],
          disagreeVotes: [user1._id, user2._id],
          status: "active",
        },
        {
          authorId: user3._id,
          content: "Ronaldo will score a hat-trick in the knockout stage.",
          agreeVotes: [user1._id],
          disagreeVotes: [user2._id, user4._id, user5._id],
          status: "active",
        },
      ]);

      console.log("Database seeded successfully!");
    } else {
      console.log("Database already has data, skipping seeding.");
    }
  } catch (error: any) {
    if (error.code === 11000) {
      console.log("Database seeding: duplicate key detected (likely run concurrently by build workers). Skipping safely.");
    } else {
      throw error;
    }
  }
}
