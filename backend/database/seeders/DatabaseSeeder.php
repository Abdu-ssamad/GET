<?php

namespace Database\Seeders;

use App\Models\Group;
use App\Models\Room;
use App\Models\Session;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Demo data for EST Agadir.
 *
 * Run it with: php artisan migrate:fresh --seed
 *
 * The timetable is valid, EXCEPT two deliberate conflicts added at the end
 * (one teacher conflict, one room conflict) so the "Conflits" page has data.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedAdmin();

        $teachers = $this->seedTeachers();
        $rooms = $this->seedRooms();
        $groups = $this->seedGroups();
        $subjects = $this->seedSubjects();

        $this->seedSessions($teachers, $rooms, $groups, $subjects);
        $this->seedDeliberateConflicts($teachers, $rooms, $groups, $subjects);
    }

    private function seedAdmin(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Abdessamad RABOUANE',
                'password' => 'password', // hashed by the User model cast
                'role' => 'admin',
                'is_active' => true,
            ]
        );
    }

    /**
     * Each teacher is created exactly like the API does it:
     * the login account and the teacher row in a single transaction.
     *
     * @return array<string, Teacher>
     */
    private function seedTeachers(): array
    {
        return [
            'alami' => $this->createTeacher('Ahmed', 'Alami', 'ahmed.alami@est-agadir.ma', '06 61 23 45 67'),
            'bennani' => $this->createTeacher('Fatima Zahra', 'Bennani', 'fatima.bennani@est-agadir.ma', '06 62 34 56 78'),
            'elidrissi' => $this->createTeacher('Youssef', 'El Idrissi', 'youssef.elidrissi@est-agadir.ma', '06 63 45 67 89'),
            'aittaleb' => $this->createTeacher('Salma', 'Ait Taleb', 'salma.aittaleb@est-agadir.ma', '06 64 56 78 90'),
            'ouazzani' => $this->createTeacher('Karim', 'Ouazzani', 'karim.ouazzani@est-agadir.ma', '06 65 67 89 01'),
            'chraibi' => $this->createTeacher('Nadia', 'Chraibi', 'nadia.chraibi@est-agadir.ma', '06 66 78 90 12'),
        ];
    }

    /**
     * Creates the user account and the teacher together.
     */
    private function createTeacher(string $firstName, string $lastName, string $email, string $phone): Teacher
    {
        return DB::transaction(function () use ($firstName, $lastName, $email, $phone) {
            $user = User::firstOrCreate(
                ['email' => $email],
                [
                    'name' => trim($firstName.' '.$lastName),
                    'password' => 'password',
                    'role' => 'teacher',
                    'is_active' => true,
                ]
            );

            return Teacher::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'email' => $email,
                    'phone' => $phone,
                ]
            );
        });
    }

    /**
     * @return array<string, Room>
     */
    private function seedRooms(): array
    {
        return [
            'amphi' => Room::firstOrCreate(['name' => 'Amphi Ibn Battuta'], ['capacity' => 150, 'type' => 'amphitheater']),
            'a101' => Room::firstOrCreate(['name' => 'Salle A101'], ['capacity' => 40, 'type' => 'classroom']),
            'a102' => Room::firstOrCreate(['name' => 'Salle A102'], ['capacity' => 35, 'type' => 'classroom']),
            'b201' => Room::firstOrCreate(['name' => 'Salle B201'], ['capacity' => 45, 'type' => 'classroom']),
            'b202' => Room::firstOrCreate(['name' => 'Salle B202'], ['capacity' => 30, 'type' => 'classroom']),
            'labo_info_1' => Room::firstOrCreate(['name' => 'Labo Informatique 1'], ['capacity' => 24, 'type' => 'lab']),
            'labo_info_2' => Room::firstOrCreate(['name' => 'Labo Informatique 2'], ['capacity' => 24, 'type' => 'lab']),
            'labo_elec' => Room::firstOrCreate(['name' => 'Labo Électrique'], ['capacity' => 20, 'type' => 'lab']),
        ];
    }

    /**
     * @return array<string, Group>
     */
    private function seedGroups(): array
    {
        return [
            'gi1' => Group::firstOrCreate(['name' => 'GI 1 - Groupe A'], ['student_count' => 42]),
            'gi2' => Group::firstOrCreate(['name' => 'GI 2 - Groupe A'], ['student_count' => 38]),
            'ge1' => Group::firstOrCreate(['name' => 'GE 1 - Groupe A'], ['student_count' => 26]),
            'tmc1' => Group::firstOrCreate(['name' => 'TMC 1 - Groupe A'], ['student_count' => 32]),
        ];
    }

    /**
     * @return array<string, Subject>
     */
    private function seedSubjects(): array
    {
        return [
            'algo' => Subject::firstOrCreate(['code' => 'ALGO101'], ['name' => 'Algorithmique et Programmation', 'color' => '#2563eb']),
            'math' => Subject::firstOrCreate(['code' => 'MATH101'], ['name' => 'Mathématiques pour l\'Informatique', 'color' => '#7c3aed']),
            'arch' => Subject::firstOrCreate(['code' => 'ARCH101'], ['name' => 'Architecture des Ordinateurs', 'color' => '#db2777']),
            'bd' => Subject::firstOrCreate(['code' => 'BD101'], ['name' => 'Bases de Données', 'color' => '#ea580c']),
            'res' => Subject::firstOrCreate(['code' => 'RES101'], ['name' => 'Réseaux Informatiques', 'color' => '#0d9488']),
            'elec' => Subject::firstOrCreate(['code' => 'ELEC101'], ['name' => 'Électronique Analogique', 'color' => '#16a34a']),
            'compta' => Subject::firstOrCreate(['code' => 'COMP101'], ['name' => 'Comptabilité Générale', 'color' => '#ca8a04']),
            'comm' => Subject::firstOrCreate(['code' => 'COMM101'], ['name' => 'Communication Professionnelle', 'color' => '#dc2626']),
        ];
    }

    /**
     * 13 valid sessions, Monday to Saturday.
     * Every session is 1, 2, 3 or 4 hours, inside 08:00-12:00 or 14:00-18:00.
     *
     * @param  array<string, Teacher>  $teachers
     * @param  array<string, Room>  $rooms
     * @param  array<string, Group>  $groups
     * @param  array<string, Subject>  $subjects
     */
    private function seedSessions(array $teachers, array $rooms, array $groups, array $subjects): void
    {
        $sessions = [
            // Lundi
            ['day' => 1, 'start' => '08:00', 'end' => '12:00', 'subject' => 'algo', 'teacher' => 'alami', 'room' => 'amphi', 'group' => 'gi1', 'type' => 'lecture'],
            ['day' => 1, 'start' => '08:00', 'end' => '10:00', 'subject' => 'math', 'teacher' => 'bennani', 'room' => 'a101', 'group' => 'gi2', 'type' => 'lecture'],
            ['day' => 1, 'start' => '10:00', 'end' => '12:00', 'subject' => 'arch', 'teacher' => 'elidrissi', 'room' => 'labo_info_1', 'group' => 'gi2', 'type' => 'practical'],
            ['day' => 1, 'start' => '14:00', 'end' => '18:00', 'subject' => 'bd', 'teacher' => 'aittaleb', 'room' => 'labo_info_2', 'group' => 'gi1', 'type' => 'practical'],
            // Mardi
            ['day' => 2, 'start' => '08:00', 'end' => '09:00', 'subject' => 'res', 'teacher' => 'ouazzani', 'room' => 'a102', 'group' => 'tmc1', 'type' => 'lecture'],
            ['day' => 2, 'start' => '09:00', 'end' => '12:00', 'subject' => 'compta', 'teacher' => 'chraibi', 'room' => 'b201', 'group' => 'tmc1', 'type' => 'lecture'],
            ['day' => 2, 'start' => '14:00', 'end' => '17:00', 'subject' => 'elec', 'teacher' => 'ouazzani', 'room' => 'labo_elec', 'group' => 'ge1', 'type' => 'practical'],
            // Mercredi
            ['day' => 3, 'start' => '08:00', 'end' => '09:00', 'subject' => 'comm', 'teacher' => 'chraibi', 'room' => 'a101', 'group' => 'gi2', 'type' => 'tutorial'],
            ['day' => 3, 'start' => '09:00', 'end' => '11:00', 'subject' => 'algo', 'teacher' => 'alami', 'room' => 'labo_info_1', 'group' => 'gi1', 'type' => 'practical'],
            // Jeudi
            ['day' => 4, 'start' => '08:00', 'end' => '11:00', 'subject' => 'elec', 'teacher' => 'ouazzani', 'room' => 'labo_elec', 'group' => 'ge1', 'type' => 'practical'],
            ['day' => 4, 'start' => '11:00', 'end' => '12:00', 'subject' => 'comm', 'teacher' => 'chraibi', 'room' => 'a102', 'group' => 'ge1', 'type' => 'tutorial'],
            // Vendredi
            ['day' => 5, 'start' => '14:00', 'end' => '16:00', 'subject' => 'math', 'teacher' => 'bennani', 'room' => 'b201', 'group' => 'ge1', 'type' => 'lecture'],
            // Samedi
            ['day' => 6, 'start' => '08:00', 'end' => '12:00', 'subject' => 'bd', 'teacher' => 'aittaleb', 'room' => 'labo_info_2', 'group' => 'gi1', 'type' => 'practical'],
        ];

        foreach ($sessions as $session) {
            Session::firstOrCreate([
                'day_of_week' => $session['day'],
                'start_time' => $session['start'],
                'teacher_id' => $teachers[$session['teacher']]->id,
                'room_id' => $rooms[$session['room']]->id,
                'group_id' => $groups[$session['group']]->id,
            ], [
                'end_time' => $session['end'],
                'subject_id' => $subjects[$session['subject']]->id,
                'type' => $session['type'],
                'notes' => null,
            ]);
        }
    }

    /**
     * The two deliberate conflicts.
     *
     * They are written straight to the database (Session::create), without
     * going through ConflictDetector, which would refuse them:
     *
     *  1. TEACHER conflict: Fatima Zahra Bennani gives two overlapping courses
     *     on Monday (08:00-10:00 in Salle A101 and 09:00-11:00 in Salle B202).
     *
     *  2. ROOM conflict: Labo Informatique 2 is booked twice on Monday afternoon
     *     (14:00-18:00 with Salma Ait Taleb and 16:00-17:00 with Karim Ouazzani).
     *
     * @param  array<string, Teacher>  $teachers
     * @param  array<string, Room>  $rooms
     * @param  array<string, Group>  $groups
     * @param  array<string, Subject>  $subjects
     */
    private function seedDeliberateConflicts(array $teachers, array $rooms, array $groups, array $subjects): void
    {
        // Conflict 1: same teacher as "MATH - GI 2 - 08:00-10:00", other room and group.
        Session::firstOrCreate([
            'day_of_week' => 1,
            'start_time' => '09:00',
            'teacher_id' => $teachers['bennani']->id,
            'room_id' => $rooms['b202']->id,
            'group_id' => $groups['ge1']->id,
        ], [
            'end_time' => '11:00',
            'subject_id' => $subjects['math']->id,
            'type' => 'lecture',
            'notes' => null,
        ]);

        // Conflict 2: same room as "BD - GI 1 - 14:00-18:00", other teacher and group.
        Session::firstOrCreate([
            'day_of_week' => 1,
            'start_time' => '16:00',
            'teacher_id' => $teachers['ouazzani']->id,
            'room_id' => $rooms['labo_info_2']->id,
            'group_id' => $groups['tmc1']->id,
        ], [
            'end_time' => '17:00',
            'subject_id' => $subjects['res']->id,
            'type' => 'tutorial',
            'notes' => null,
        ]);
    }
}
