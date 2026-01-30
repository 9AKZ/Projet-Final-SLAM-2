import { v4 as uuidv4 } from 'uuid';
import { hashPassword } from '../utils/hash.util.js';
import { testConnection } from '../config/db.js';
import { User, Event, Inscription, Payment } from '../models/index.js';

/**
 * Script de Seed complet pour OneLastEvent - Version Française intégrale
 */
async function seed() {
  console.log('🌱 Démarrage du remplissage de la base de données (Seeding)...\n');

  try {
    // 1. Test de connexion
    const connected = await testConnection();
    if (!connected) {
      console.error('❌ Impossible de se connecter à la base de données.');
      process.exit(1);
    }

    // 2. Nettoyage automatique (On force la remise à zéro pour éviter les erreurs)
    console.log('🗑️ Nettoyage des anciennes données...');
    await Payment.destroy({ where: {} });
    await Inscription.destroy({ where: {} });
    await Event.destroy({ where: {} });
    await User.destroy({ where: {} });
    console.log('✅ Base de données prête pour les nouvelles données.\n');

    // 3. Hachage des mots de passe
    const adminPassword = await hashPassword('Admin123!');
    const userPassword = await hashPassword('User1234!');
    const organizerPassword = await hashPassword('Organizer1!');

    // 4. Création des utilisateurs (8 au total)
    console.log('👤 Création des utilisateurs...');
    
    const admin = await User.create({
      id: uuidv4(),
      email: 'admin@onelastevent.com',
      password_hash: adminPassword,
      full_name: 'Adel Administrateur',
      role: 'ADMIN',
      is_verified: true,
      bio: 'Administrateur principal de la plateforme OneLastEvent.',
    });
    console.log(`   ✅ Admin créé : ${admin.email}`);

    const organizer1 = await User.create({
      id: uuidv4(),
      email: 'organisateur1@exemple.com',
      password_hash: organizerPassword,
      full_name: 'Marie Dupont',
      role: 'ORGANIZER',
      is_verified: true,
      bio: 'Organisatrice spécialisée dans les conférences tech et ateliers.',
    });
    console.log(`   ✅ Organisateur 1 créé : ${organizer1.email}`);

    const organizer2 = await User.create({
      id: uuidv4(),
      email: 'organisateur2@exemple.com',
      password_hash: organizerPassword,
      full_name: 'Jean Martin',
      role: 'ORGANIZER',
      is_verified: true,
      bio: 'Expert en événements culturels et dégustations.',
    });
    console.log(`   ✅ Organisateur 2 créé : ${organizer2.email}`);

    const users = [];
    for (let i = 1; i <= 5; i++) {
      const user = await User.create({
        id: uuidv4(),
        email: `utilisateur${i}@exemple.com`,
        password_hash: userPassword,
        full_name: `Utilisateur ${i}`,
        role: 'USER',
        is_verified: true,
        bio: `Utilisateur régulier de la plateforme numéro ${i}`,
      });
      users.push(user);
    }
    console.log(`   ✅ 5 utilisateurs standards créés.`);

    // 5. Création des événements (8 au total - 7 publiés, 1 brouillon)
    console.log('\n📅 Création des événements...');
    const events = [];

    // Événement 1
    const event1 = await Event.create({
      id: uuidv4(),
      organizer_id: organizer1.id,
      title: 'Introduction au Développement Web',
      description: 'Un atelier gratuit pour débutants afin d\'apprendre les bases du HTML, CSS et JavaScript. Parfait pour commencer votre voyage dans le code.',
      location: 'Paris, France - En ligne',
      start_datetime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      end_datetime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
      capacity: 100,
      price: 0,
      currency: 'EUR',
      status: 'PUBLISHED',
      tags: ['tech', 'atelier', 'gratuit', 'débutant'],
    });
    events.push(event1);
    console.log(`   ✅ Événement : ${event1.title}`);

    // Événement 2
    const event2 = await Event.create({
      id: uuidv4(),
      organizer_id: organizer1.id,
      title: 'Masterclass Patterns React Avancés',
      description: 'Plongez dans les patterns React complexes : composants composés, render props et hooks personnalisés.',
      location: 'Lyon, France',
      start_datetime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      end_datetime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
      capacity: 30,
      price: 149.99,
      currency: 'EUR',
      status: 'PUBLISHED',
      tags: ['react', 'javascript', 'atelier', 'avancé'],
    });
    events.push(event2);
    console.log(`   ✅ Événement : ${event2.title}`);

    // Événement 3
    const event3 = await Event.create({
      id: uuidv4(),
      organizer_id: organizer2.id,
      title: 'Festival de Musique Été 2026',
      description: 'Trois jours de musique live avec des artistes locaux et internationaux. Food trucks et art !',
      location: 'Bordeaux, France',
      start_datetime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      end_datetime: new Date(Date.now() + 33 * 24 * 60 * 60 * 1000),
      capacity: 5000,
      price: 89.00,
      currency: 'EUR',
      status: 'PUBLISHED',
      tags: ['musique', 'festival', 'été'],
    });
    events.push(event3);
    console.log(`   ✅ Événement : ${event3.title}`);

    // Événement 4
    const event4 = await Event.create({
      id: uuidv4(),
      organizer_id: organizer1.id,
      title: 'Soirée Networking Startups',
      description: 'Rencontrez des entrepreneurs, investisseurs et passionnés de tech. Trouvez votre futur co-fondateur !',
      location: 'Paris, France',
      start_datetime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      end_datetime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
      capacity: 150,
      price: 25.00,
      currency: 'EUR',
      status: 'PUBLISHED',
      tags: ['networking', 'startup', 'business'],
    });
    events.push(event4);
    console.log(`   ✅ Événement : ${event4.title}`);

    // Événement 5
    const event5 = await Event.create({
      id: uuidv4(),
      organizer_id: organizer2.id,
      title: 'Dégustation de Vins et Fromages',
      description: 'Découvrez les crus français avec notre sommelier. Dégustation de 8 vins avec produits locaux.',
      location: 'Toulouse, France',
      start_datetime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      end_datetime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
      capacity: 25,
      price: 75.00,
      currency: 'EUR',
      status: 'PUBLISHED',
      tags: ['vin', 'dégustation', 'culture'],
    });
    events.push(event5);
    console.log(`   ✅ Événement : ${event5.title}`);

    // Événement 6
    const event6 = await Event.create({
      id: uuidv4(),
      organizer_id: organizer1.id,
      title: 'Masterclass Backend Node.js',
      description: 'Apprenez à construire des applications backend scalables avec Node.js, Express et Sequelize.',
      location: 'En ligne',
      start_datetime: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      end_datetime: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
      capacity: 50,
      price: 199.00,
      currency: 'EUR',
      status: 'PUBLISHED',
      tags: ['nodejs', 'backend', 'programmation'],
    });
    events.push(event6);
    console.log(`   ✅ Événement : ${event6.title}`);

    // Événement 7 (Brouillon)
    const event7 = await Event.create({
      id: uuidv4(),
      organizer_id: organizer1.id,
      title: 'Atelier IA & Machine Learning - Bientôt disponible',
      description: 'Les fondamentaux du Machine Learning avec Python.',
      location: 'À définir',
      start_datetime: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      capacity: 40,
      price: 299.00,
      currency: 'EUR',
      status: 'DRAFT',
      tags: ['ia', 'python'],
    });
    events.push(event7);
    console.log(`   ✅ Événement (brouillon) : ${event7.title}`);

    // Événement 8
    const event8 = await Event.create({
      id: uuidv4(),
      organizer_id: organizer2.id,
      title: 'Yoga Communautaire au Parc',
      description: 'Séance gratuite en plein air pour tous les niveaux. Apportez votre tapis !',
      location: 'Parc de la Tête d\'Or, Lyon',
      start_datetime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      end_datetime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 1.5 * 60 * 60 * 1000),
      capacity: 50,
      price: 0,
      currency: 'EUR',
      status: 'PUBLISHED',
      tags: ['yoga', 'gratuit', 'bien-être'],
    });
    events.push(event8);
    console.log(`   ✅ Événement : ${event8.title}`);

    // 6. Création des Inscriptions
    console.log('\n📝 Création des inscriptions...');
    const inscriptions = [];

    // Inscriptions pour l'événement 1
    for (let i = 0; i < 3; i++) {
      const ins = await Inscription.create({
        id: uuidv4(),
        event_id: event1.id,
        user_id: users[i].id,
        status: 'CONFIRMED',
      });
      inscriptions.push(ins);
      await event1.increment('current_participants');
    }
    console.log(`   ✅ 3 inscriptions pour "${event1.title}"`);

    // Inscriptions pour le Yoga
    for (let i = 0; i < 2; i++) {
      const ins = await Inscription.create({
        id: uuidv4(),
        event_id: event8.id,
        user_id: users[i + 2].id,
        status: 'CONFIRMED',
      });
      inscriptions.push(ins);
      await event8.increment('current_participants');
    }
    console.log(`   ✅ 2 inscriptions pour "${event8.title}"`);

    // Inscription payante confirmée
    const paidInscription1 = await Inscription.create({
      id: uuidv4(),
      event_id: event2.id,
      user_id: users[0].id,
      status: 'CONFIRMED',
    });
    await event2.increment('current_participants');

    // 7. Création des Paiements
    console.log('\n💳 Création des paiements...');
    await Payment.create({
      id: uuidv4(),
      user_id: users[0].id,
      event_id: event2.id,
      inscription_id: paidInscription1.id,
      amount: event2.price,
      currency: event2.currency,
      provider: 'mock',
      provider_payment_id: `pay_${Date.now()}`,
      status: 'PAID',
    });
    console.log(`   ✅ Paiement effectué pour "${event2.title}"`);

    // Inscription en attente
    const pendingInsc = await Inscription.create({
      id: uuidv4(),
      event_id: event4.id,
      user_id: users[1].id,
      status: 'PENDING',
    });
    await event4.increment('current_participants');

    await Payment.create({
      id: uuidv4(),
      user_id: users[1].id,
      event_id: event4.id,
      inscription_id: pendingInsc.id,
      amount: event4.price,
      currency: event4.currency,
      provider: 'mock',
      status: 'PENDING',
    });
    console.log(`   ✅ Paiement en attente pour "${event4.title}"`);

    console.log('\n✨ Seeding terminé avec succès !');
    console.log('📋 Résumé : 8 utilisateurs, 8 événements, 7 inscriptions, 2 paiements.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Échec du seeding :', error.message);
    process.exit(1);
  }
}

seed();