import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Calculator, RefreshCw, Droplets, Target, Download, History, Percent } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const BMICalculator = () => {
  const [height, setHeight] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [age, setAge] = useState<string>("");
  const [gender, setGender] = useState<string>("");
  const [activityLevel, setActivityLevel] = useState<string>("");
  const [isMetric, setIsMetric] = useState<boolean>(true);
  const [neck, setNeck] = useState<string>("");
  const [waist, setWaist] = useState<string>("");
  const [hip, setHip] = useState<string>("");
  
  const [bmi, setBmi] = useState<number | null>(null);
  const [category, setCategory] = useState<string>("");
  const [calories, setCalories] = useState<number | null>(null);
  const [idealWeight, setIdealWeight] = useState<number | null>(null);
  const [waterIntake, setWaterIntake] = useState<number | null>(null);
  const [bodyFat, setBodyFat] = useState<number | null>(null);
  const [error, setError] = useState<string>("");
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('bmi-calculator-history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const calculateResults = () => {
    setError("");

    if (!height || !weight || !age || !gender || !activityLevel) {
      setError("Please fill in all fields");
      return;
    }

    const heightNum = parseFloat(height);
    const weightNum = parseFloat(weight);
    const ageNum = parseFloat(age);

    if (isNaN(heightNum) || isNaN(weightNum) || isNaN(ageNum)) {
      setError("Please enter valid numbers");
      return;
    }

    if (heightNum <= 0 || weightNum <= 0 || ageNum <= 0) {
      setError("All values must be positive numbers");
      return;
    }

    if (ageNum < 15 || ageNum > 100) {
      setError("Age must be between 15 and 100");
      return;
    }

    let heightInCm = heightNum;
    let weightInKg = weightNum;
    
    if (!isMetric) {
      heightInCm = heightNum * 30.48;
      weightInKg = weightNum * 0.453592;
    }

    const heightInMeters = heightInCm / 100;
    const calculatedBMI = weightInKg / (heightInMeters * heightInMeters);
    const roundedBMI = Math.round(calculatedBMI * 10) / 10;
    setBmi(roundedBMI);

    let bmiCategory = "";
    if (roundedBMI < 18.5) {
      bmiCategory = "Underweight";
    } else if (roundedBMI >= 18.5 && roundedBMI < 25) {
      bmiCategory = "Normal Weight";
    } else if (roundedBMI >= 25 && roundedBMI < 30) {
      bmiCategory = "Overweight";
    } else {
      bmiCategory = "Obese";
    }
    setCategory(bmiCategory);

    let bmr = 0;
    if (gender === "male") {
      bmr = 88.362 + (13.397 * weightInKg) + (4.799 * heightInCm) - (5.677 * ageNum);
    } else {
      bmr = 447.593 + (9.247 * weightInKg) + (3.098 * heightInCm) - (4.330 * ageNum);
    }

    const activityMultipliers: { [key: string]: number } = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      veryActive: 1.9,
    };

    const dailyCalories = bmr * activityMultipliers[activityLevel];
    const roundedCalories = Math.round(dailyCalories);
    setCalories(roundedCalories);

    let idealWeightKg = 0;
    const heightInInches = heightInCm / 2.54;
    
    if (gender === "male") {
      idealWeightKg = 52 + (1.9 * (heightInInches - 60));
    } else {
      idealWeightKg = 49 + (1.7 * (heightInInches - 60));
    }
    
    const displayIdealWeight = isMetric ? Math.round(idealWeightKg) : Math.round(idealWeightKg * 2.20462);
    setIdealWeight(displayIdealWeight);

    const baseWater = weightInKg * 35;
    const activityBonus = activityLevel === 'sedentary' ? 0 : 
                         activityLevel === 'light' ? 300 :
                         activityLevel === 'moderate' ? 500 :
                         activityLevel === 'active' ? 700 : 900;
    
    const totalWaterMl = baseWater + activityBonus;
    setWaterIntake(Math.round(totalWaterMl));

    if (neck && waist && (gender === 'female' ? hip : true)) {
      const neckCm = isMetric ? parseFloat(neck) : parseFloat(neck) * 2.54;
      const waistCm = isMetric ? parseFloat(waist) : parseFloat(waist) * 2.54;
      const hipCm = gender === 'female' && hip ? (isMetric ? parseFloat(hip) : parseFloat(hip) * 2.54) : 0;
      
      let bodyFatPercent = 0;
      if (gender === 'male') {
        bodyFatPercent = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightInCm)) - 450;
      } else {
        bodyFatPercent = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.22100 * Math.log10(heightInCm)) - 450;
      }
      setBodyFat(Math.round(bodyFatPercent * 10) / 10);
    }

    const newEntry = {
      date: new Date().toISOString(),
      bmi: roundedBMI,
      weight: isMetric ? weightInKg : weightNum,
      calories: roundedCalories,
      bodyFat: bodyFat
    };
    const newHistory = [newEntry, ...history.slice(0, 9)];
    setHistory(newHistory);
    localStorage.setItem('bmi-calculator-history', JSON.stringify(newHistory));
  };

  const resetCalculator = () => {
    setHeight("");
    setWeight("");
    setAge("");
    setGender("");
    setActivityLevel("");
    setNeck("");
    setWaist("");
    setHip("");
    setBmi(null);
    setCategory("");
    setCalories(null);
    setIdealWeight(null);
    setWaterIntake(null);
    setBodyFat(null);
    setError("");
  };

  const exportResults = () => {
    const results = `Body Insights - Health Report
=============================
Date: ${new Date().toLocaleDateString()}
BMI: ${bmi} (${category})
Daily Calories: ${calories}
Ideal Weight: ${idealWeight} ${isMetric ? 'kg' : 'lbs'}
Water Intake: ${Math.round(waterIntake! / 1000 * 10) / 10} liters${bodyFat ? `\nBody Fat: ${bodyFat}%` : ''}

Generated by Body Insights`;
    
    const blob = new Blob([results], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bmi-results-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getCategoryColor = () => {
    if (category === "Underweight") return "text-info";
    if (category === "Normal Weight") return "text-success";
    if (category === "Overweight") return "text-warning";
    if (category === "Obese") return "text-destructive";
    return "";
  };

  const getCategoryBgColor = () => {
    if (category === "Underweight") return "bg-info/10";
    if (category === "Normal Weight") return "bg-success/10";
    if (category === "Overweight") return "bg-warning/10";
    if (category === "Obese") return "bg-destructive/10";
    return "";
  };

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-8 shadow-medium animate-scale-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-full mb-4">
            <Calculator className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Body Insights
          </h1>
          <p className="text-muted-foreground">
            Your complete health & fitness calculator
          </p>
        </div>

        <Tabs defaultValue="calculator" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="calculator">Calculator</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="calculator" className="space-y-5 mt-6">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <span className="text-sm font-medium">Imperial</span>
              <Switch checked={isMetric} onCheckedChange={setIsMetric} />
              <span className="text-sm font-medium">Metric</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="height" className="text-sm font-medium text-foreground">
                  Height ({isMetric ? 'cm' : 'ft'})
                </label>
                <Input
                  id="height"
                  type="number"
                  placeholder={isMetric ? "170" : "5.7"}
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="h-11 text-base"
                  step={isMetric ? "1" : "0.1"}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="weight" className="text-sm font-medium text-foreground">
                  Weight ({isMetric ? 'kg' : 'lbs'})
                </label>
                <Input
                  id="weight"
                  type="number"
                  placeholder={isMetric ? "70" : "154"}
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="h-11 text-base"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="age" className="text-sm font-medium text-foreground">
                  Age (years)
                </label>
                <Input
                  id="age"
                  type="number"
                  placeholder="25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="h-11 text-base"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="gender" className="text-sm font-medium text-foreground">
                  Gender
                </label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger className="h-11 text-base">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="activity" className="text-sm font-medium text-foreground">
                Activity Level
              </label>
              <Select value={activityLevel} onValueChange={setActivityLevel}>
                <SelectTrigger className="h-11 text-base">
                  <SelectValue placeholder="Select your activity level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sedentary">
                    Sedentary (little or no exercise)
                  </SelectItem>
                  <SelectItem value="light">
                    Lightly Active (exercise 1-3 days/week)
                  </SelectItem>
                  <SelectItem value="moderate">
                    Moderately Active (exercise 3-5 days/week)
                  </SelectItem>
                  <SelectItem value="active">
                    Very Active (exercise 6-7 days/week)
                  </SelectItem>
                  <SelectItem value="veryActive">
                    Extra Active (very hard exercise/physical job)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="p-4 rounded-lg bg-muted/30 space-y-4">
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4" />
                <span className="text-sm font-medium">Body Fat Calculator (Optional)</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Neck ({isMetric ? 'cm' : 'in'})
                  </label>
                  <Input
                    type="number"
                    placeholder={isMetric ? "35" : "14"}
                    value={neck}
                    onChange={(e) => setNeck(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Waist ({isMetric ? 'cm' : 'in'})
                  </label>
                  <Input
                    type="number"
                    placeholder={isMetric ? "80" : "32"}
                    value={waist}
                    onChange={(e) => setWaist(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>
                
                {gender === 'female' && (
                  <div className="space-y-2 col-span-2">
                    <label className="text-sm font-medium text-foreground">
                      Hip ({isMetric ? 'cm' : 'in'})
                    </label>
                    <Input
                      type="number"
                      placeholder={isMetric ? "95" : "37"}
                      value={hip}
                      onChange={(e) => setHip(e.target.value)}
                      className="h-10 text-sm"
                    />
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 animate-fade-in">
                <p className="text-sm text-destructive text-center">{error}</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                onClick={calculateResults}
                className="flex-1 h-12 bg-gradient-primary hover:opacity-90 transition-opacity"
              >
                <Calculator className="w-4 h-4 mr-2" />
                Calculate
              </Button>
              <Button
                onClick={resetCalculator}
                variant="outline"
                className="h-12 px-6"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
              {bmi && (
                <Button
                  onClick={exportResults}
                  variant="outline"
                  className="h-12 px-6"
                >
                  <Download className="w-4 h-4" />
                </Button>
              )}
            </div>

            {bmi !== null && calories !== null && (
              <div className="mt-8 space-y-4 animate-slide-up">
                <div className={`p-6 rounded-xl ${getCategoryBgColor()}`}>
                  <div className="text-center space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Your BMI</p>
                      <p className="text-5xl font-bold text-foreground">{bmi}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Category</p>
                      <p className={`text-2xl font-semibold ${getCategoryColor()}`}>
                        {category}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-success/10">
                    <div className="text-center space-y-1">
                      <Target className="w-5 h-5 text-success mx-auto" />
                      <div>
                        <p className="text-xs text-muted-foreground">Ideal Weight</p>
                        <p className="text-xl font-bold text-success">{idealWeight}</p>
                        <p className="text-xs text-muted-foreground">{isMetric ? 'kg' : 'lbs'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-info/10">
                    <div className="text-center space-y-1">
                      <Droplets className="w-5 h-5 text-info mx-auto" />
                      <div>
                        <p className="text-xs text-muted-foreground">Daily Water</p>
                        <p className="text-xl font-bold text-info">{Math.round(waterIntake! / 1000 * 10) / 10}</p>
                        <p className="text-xs text-muted-foreground">liters</p>
                      </div>
                    </div>
                  </div>

                  {bodyFat && (
                    <div className="p-3 rounded-xl bg-warning/10">
                      <div className="text-center space-y-1">
                        <Percent className="w-5 h-5 text-warning mx-auto" />
                        <div>
                          <p className="text-xs text-muted-foreground">Body Fat</p>
                          <p className="text-xl font-bold text-warning">{bodyFat}</p>
                          <p className="text-xs text-muted-foreground">%</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6 rounded-xl bg-primary/10">
                  <div className="text-center space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Daily Calorie Needs
                      </p>
                      <p className="text-5xl font-bold text-primary">{calories}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        calories/day
                      </p>
                    </div>
                    <div className="pt-4 space-y-2 text-xs border-t border-border/50">
                      <p className="text-muted-foreground">
                        Based on your activity level and Harris-Benedict formula
                      </p>
                      <div className="grid grid-cols-3 gap-2 pt-2">
                        <div className="text-center p-2 rounded-lg bg-background/50">
                          <p className="text-destructive font-semibold">
                            {Math.round(calories - 500)}
                          </p>
                          <p className="text-muted-foreground text-xs mt-1">
                            Weight Loss
                          </p>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-background/50">
                          <p className="text-success font-semibold">{calories}</p>
                          <p className="text-muted-foreground text-xs mt-1">
                            Maintain
                          </p>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-background/50">
                          <p className="text-info font-semibold">
                            {Math.round(calories + 500)}
                          </p>
                          <p className="text-muted-foreground text-xs mt-1">
                            Weight Gain
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-muted/50">
                  <p className="text-xs text-muted-foreground text-center mb-3 font-medium">
                    BMI Categories Reference
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Underweight</span>
                      <span className="text-info font-medium">&lt; 18.5</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Normal Weight</span>
                      <span className="text-success font-medium">18.5 - 24.9</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Overweight</span>
                      <span className="text-warning font-medium">25 - 29.9</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Obese</span>
                      <span className="text-destructive font-medium">≥ 30</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <History className="w-5 h-5" />
                <h3 className="text-lg font-semibold">Progress History</h3>
              </div>
              
              {history.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No history yet. Calculate your BMI to start tracking!</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {history.map((entry, index) => (
                    <div key={index} className="p-4 rounded-lg bg-muted/30 border">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm text-muted-foreground">
                          {new Date(entry.date).toLocaleDateString()}
                        </span>
                        <span className="text-sm font-medium">
                          BMI: {entry.bmi}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Weight:</span>
                          <br />
                          <span className="font-medium">{entry.weight} {isMetric ? 'kg' : 'lbs'}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Calories:</span>
                          <br />
                          <span className="font-medium">{entry.calories}</span>
                        </div>
                        {entry.bodyFat && (
                          <div>
                            <span className="text-muted-foreground">Body Fat:</span>
                            <br />
                            <span className="font-medium">{entry.bodyFat}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {history.length > 0 && (
                <Button 
                  onClick={() => {
                    setHistory([]);
                    localStorage.removeItem('bmi-calculator-history');
                  }}
                  variant="outline" 
                  className="w-full"
                >
                  Clear History
                </Button>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
};

export default BMICalculator;