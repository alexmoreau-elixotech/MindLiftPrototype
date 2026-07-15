import React, { useEffect, useState } from "react";
import { Alert, Pressable, View } from "react-native";
import type { Task } from "@control-room/shared";
import { useAuth } from "../store/auth";
import { Button, Card, Field, Muted, Subtitle } from "../components/ui";
import { theme } from "../theme/theme";

export function TasksScreen() {
  const { api, who } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");

  async function load() {
    try {
      setTasks(await api.get<Task[]>("/api/modules/tasks"));
    } catch (e) {
      Alert.alert("Couldn't load tasks", (e as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!title.trim()) return;
    try {
      await api.post("/api/modules/tasks", { title, createdBy: who });
      setTitle("");
      await load();
    } catch (e) {
      Alert.alert("Couldn't add", (e as Error).message);
    }
  }

  async function toggle(t: Task) {
    try {
      await api.patch(`/api/modules/tasks/${t.id}`, { done: !t.done });
      await load();
    } catch (e) {
      Alert.alert("Couldn't update", (e as Error).message);
    }
  }

  async function remove(id: string) {
    try {
      await api.del(`/api/modules/tasks/${id}`);
      await load();
    } catch (e) {
      Alert.alert("Couldn't delete", (e as Error).message);
    }
  }

  return (
    <>
      <Card>
        <Subtitle>Add a task</Subtitle>
        <Field value={title} onChangeText={setTitle} placeholder="What needs doing?" />
        <Button label="Add task" onPress={add} />
      </Card>

      {tasks.length === 0 ? (
        <Muted>Nothing on the list. Nice.</Muted>
      ) : (
        tasks.map((t) => (
          <Card key={t.id}>
            <Pressable
              onPress={() => toggle(t)}
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  borderWidth: 2,
                  borderColor: t.done ? theme.colors.success : theme.colors.border,
                  backgroundColor: t.done ? theme.colors.success : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {t.done ? <Muted>✓</Muted> : null}
              </View>
              <Subtitle>{t.title}</Subtitle>
            </Pressable>
            <Muted>Added by {t.createdBy}</Muted>
            <Button label="Delete" variant="danger" onPress={() => remove(t.id)} />
          </Card>
        ))
      )}
    </>
  );
}
