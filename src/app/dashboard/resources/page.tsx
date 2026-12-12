import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const resources = [
  { name: "IELTS Official", url: "https://www.ielts.org/", note: "Official test info, formats, and practice." },
  { name: "British Council IELTS", url: "https://takeielts.britishcouncil.org/", note: "Free practice and preparation." },
  { name: "IDP IELTS", url: "https://ielts.idp.com/", note: "Practice materials and test guidance." },
  { name: "IELTS Liz", url: "https://ieltsliz.com/", note: "Lessons and tips (independent teacher)." },
  { name: "IELTS Simon", url: "https://www.ielts-simon.com/", note: "Lessons and sample answers (independent teacher)." },
];

export default function ResourcesPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Resources List</h1>
        <p className="text-sm text-muted-foreground">Useful IELTS websites to practice and learn.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {resources.map((r) => (
          <Card key={r.url}>
            <CardHeader>
              <CardTitle className="text-base">
                <a href={r.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                  {r.name}
                </a>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{r.note}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
