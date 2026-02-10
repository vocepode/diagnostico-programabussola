import { Card, CardContent, CardHeader } from "@/components/ui/card";

export type RedFlagItem = {
  id: string;
  title: string;
  meaning: string;
  consequence: string;
  firstFix: string;
};

export function RedFlagList({ items }: { items: RedFlagItem[] }) {
  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-neutral-600">
          Nenhuma red flag detectada com as regras atuais.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      {items.map((rf) => (
        <Card key={rf.id}>
          <CardHeader className="space-y-1">
            <div className="font-semibold">{rf.title}</div>
            <div className="text-sm text-neutral-600">{rf.meaning}</div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Consequência:</span> {rf.consequence}
            </div>
            <div>
              <span className="font-medium">Primeiro ajuste:</span> {rf.firstFix}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

