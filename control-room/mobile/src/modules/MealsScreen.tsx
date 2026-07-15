import React, { useEffect, useState } from "react";
import { Alert } from "react-native";
import type { MealPlan } from "@control-room/shared";
import { useAuth } from "../store/auth";
import { Button, Card, Field, Muted, Subtitle } from "../components/ui";
import { MarkdownView } from "../components/Markdown";

export function MealsScreen() {
  const { api, who } = useAuth();
  const [plans, setPlans] = useState<MealPlan[]>([]);
  const [preferences, setPreferences] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      setPlans(await api.get<MealPlan[]>("/api/modules/meals"));
    } catch (e) {
      Alert.alert("Couldn't load meal plans", (e as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function generate() {
    if (!preferences.trim()) return;
    setLoading(true);
    try {
      await api.post("/api/modules/meals/generate", { preferences, createdBy: who });
      setPreferences("");
      await load();
    } catch (e) {
      Alert.alert("Generation failed", (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    try {
      await api.del(`/api/modules/meals/${id}`);
      await load();
    } catch (e) {
      Alert.alert("Couldn't delete", (e as Error).message);
    }
  }

  return (
    <>
      <Card>
        <Subtitle>Plan a week with Claude</Subtitle>
        <Muted>List your preferences — e.g. "vegetarian, high protein, quick dinners".</Muted>
        <Field
          value={preferences}
          onChangeText={setPreferences}
          placeholder="Your preferences…"
          multiline
        />
        <Button label={loading ? "Planning…" : "Generate meal plan"} onPress={generate} loading={loading} />
      </Card>

      {plans.length === 0 ? (
        <Muted>No meal plans yet. Generate one above.</Muted>
      ) : (
        plans.map((p) => (
          <Card key={p.id} accent="#22c55e">
            <Subtitle>{p.title}</Subtitle>
            <Muted>Added by {p.createdBy}</Muted>
            <MarkdownView>{p.plan}</MarkdownView>
            {p.groceryList ? <MarkdownView>{p.groceryList}</MarkdownView> : null}
            <Button label="Delete" variant="danger" onPress={() => remove(p.id)} />
          </Card>
        ))
      )}
    </>
  );
}
