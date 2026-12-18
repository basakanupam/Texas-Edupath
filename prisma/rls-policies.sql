-- ============================================================================
-- Texas EduPath — Supabase Row Level Security (RLS) Policies
-- Apply after running `npx prisma db push` or `npx prisma migrate deploy`
-- Ensures student academic data (GPA, SAT/ACT, class rank, saved lists,
-- applications, recommendations) is strictly scoped to auth.uid().
-- ============================================================================

-- Public read-only institutional datasets
ALTER TABLE "DataSource" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "University" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UniversityMetrics" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UniversityCosts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AcademicProgram" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Scholarship" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read DataSource" ON "DataSource" FOR SELECT USING (true);
CREATE POLICY "Public read University" ON "University" FOR SELECT USING (true);
CREATE POLICY "Public read UniversityMetrics" ON "UniversityMetrics" FOR SELECT USING (true);
CREATE POLICY "Public read UniversityCosts" ON "UniversityCosts" FOR SELECT USING (true);
CREATE POLICY "Public read AcademicProgram" ON "AcademicProgram" FOR SELECT USING (true);
CREATE POLICY "Public read Scholarship" ON "Scholarship" FOR SELECT USING (true);

-- Private student-owned tables (strictly owner-scoped)
ALTER TABLE "Student" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudentPreferences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SavedUniversity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Recommendation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Application" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students own profile select" ON "Student"
  FOR SELECT USING (auth.uid()::text = "authUserId");
CREATE POLICY "Students own profile insert" ON "Student"
  FOR INSERT WITH CHECK (auth.uid()::text = "authUserId");
CREATE POLICY "Students own profile update" ON "Student"
  FOR UPDATE USING (auth.uid()::text = "authUserId");
CREATE POLICY "Students own profile delete" ON "Student"
  FOR DELETE USING (auth.uid()::text = "authUserId");

CREATE POLICY "Students own preferences" ON "StudentPreferences"
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM "Student" s
      WHERE s.id = "StudentPreferences"."studentId"
        AND s."authUserId" = auth.uid()::text
    )
  );

CREATE POLICY "Students own saved universities" ON "SavedUniversity"
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM "Student" s
      WHERE s.id = "SavedUniversity"."studentId"
        AND s."authUserId" = auth.uid()::text
    )
  );

CREATE POLICY "Students own recommendations" ON "Recommendation"
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM "Student" s
      WHERE s.id = "Recommendation"."studentId"
        AND s."authUserId" = auth.uid()::text
    )
  );

CREATE POLICY "Students own applications" ON "Application"
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM "Student" s
      WHERE s.id = "Application"."studentId"
        AND s."authUserId" = auth.uid()::text
    )
  );
