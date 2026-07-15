import React, { useEffect, useState } from "react";
import { Alert } from "react-native";
import type { WorkoutProgram } from "@control-room/shared";
import { useAuth } from "../store/auth";
import { Button, Card, Field, Muted, Subtitle } from "../components/ui";
import { MarkdownView } from "../components/Markdown";

export function WorkoutsScreen() {
  const { api, who } = useAuth();
  const [programs, setPrograms] = useState<WorkoutProgram[]>([]);
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      setPrograms(await api.get<WorkoutProgram[]>("/api/modules/workouts"));
    } catch (e) {
      Alert.alert("Couldn't load programs", (e as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function generate() {
    if (!goal.trim()) return;
    setLoading(true);
    try {
      await api.post("/api/modules/workouts/generate", { goal, createdBy: who });
      setGoal("");
      await load();
    } catch (e) {
      Alert.alert("Generation failed", (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    try {
      await api.del(`/api/modules/workouts/${id}`);
      await load();
    } catch (e) {
      Alert.alert("Couldn't delete", (e as Error).message);
    }
  }

  return (
    <>
      <Card>
        <Subtitle>New program with Claude</Subtitle>
        <Muted>Describe your goal — e.g. "build strength, 3 days a week, dumbbells only".</Muted>
        <Field
          value={goal}
          onChangeText={setGoal}
          placeholder="Your goal…"
          multiline
        />
        <Button label={loading ? "Building…" : "Generate program"} onPress={generate} loading={loading} />
      </Card>

      {programs.length === 0 ? (
        <Muted>No programs yet. Generate your first one above.</Muted>
      ) : (
        programs.map((p) => (
          <Card key={p.id} accent="#f97316">
            <Subtitle>{p.title}</Subtitle>
            <Muted>Added by {p.createdBy}</Muted>
            <MarkdownView>{p.plan}</MarkdownView>
            <Button label="Delete" variant="danger" onPress={() => remove(p.id)} />
          </Card>
        ))
      )}
    </>
  );
}
