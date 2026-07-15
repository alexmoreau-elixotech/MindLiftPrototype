import React, { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import type { Expense } from "@control-room/shared";
import { useAuth } from "../store/auth";
import { Button, Card, Field, Muted, Subtitle, Title } from "../components/ui";

interface FinancesData {
  expenses: Expense[];
  totalCents: number;
}

const today = () => new Date().toISOString().slice(0, 10);

export function FinancesScreen() {
  const { api, who } = useAuth();
  const [data, setData] = useState<FinancesData>({ expenses: [], totalCents: 0 });
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("general");
  const [summary, setSummary] = useState<string | null>(null);
  const [summarizing, setSummarizing] = useState(false);

  async function load() {
    try {
      setData(await api.get<FinancesData>("/api/modules/finances"));
    } catch (e) {
      Alert.alert("Couldn't load expenses", (e as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    const dollars = parseFloat(amount);
    if (!description.trim() || Number.isNaN(dollars)) {
      Alert.alert("Add expense", "Enter a description and a valid amount.");
      return;
    }
    try {
      await api.post("/api/modules/finances", {
        description,
        amountCents: Math.round(dollars * 100),
        category: category || "general",
        date: today(),
        createdBy: who,
      });
      setDescription("");
      setAmount("");
      await load();
    } catch (e) {
      Alert.alert("Couldn't add", (e as Error).message);
    }
  }

  async function remove(id: string) {
    try {
      await api.del(`/api/modules/finances/${id}`);
      await load();
    } catch (e) {
      Alert.alert("Couldn't delete", (e as Error).message);
    }
  }

  async function summarize() {
    setSummarizing(true);
    try {
      const res = await api.post<{ text: string }>("/api/modules/finances/summarize");
      setSummary(res.text);
    } catch (e) {
      Alert.alert("Summary failed", (e as Error).message);
    } finally {
      setSummarizing(false);
    }
  }

  return (
    <>
      <Card accent="#38bdf8">
        <Muted>Total spent</Muted>
        <Title>${(data.totalCents / 100).toFixed(2)}</Title>
        <Button label={summarizing ? "Thinking…" : "Summarize with Claude"} variant="ghost" onPress={summarize} loading={summarizing} />
        {summary ? <Muted>{summary}</Muted> : null}
      </Card>

      <Card>
        <Subtitle>Add an expense</Subtitle>
        <Field value={description} onChangeText={setDescription} placeholder="Description" />
        <Field value={amount} onChangeText={setAmount} placeholder="Amount (e.g. 42.50)" keyboardType="decimal-pad" />
        <Field value={category} onChangeText={setCategory} placeholder="Category" />
        <Button label="Add expense" onPress={add} />
      </Card>

      {data.expenses.length === 0 ? (
        <Muted>No expenses yet.</Muted>
      ) : (
        data.expenses.map((e) => (
          <Card key={e.id}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Subtitle>{e.description}</Subtitle>
              <Subtitle>${(e.amountCents / 100).toFixed(2)}</Subtitle>
            </View>
            <Muted>
              {e.category} · {e.date} · {e.createdBy}
            </Muted>
            <Button label="Delete" variant="danger" onPress={() => remove(e.id)} />
          </Card>
        ))
      )}
    </>
  );
}
