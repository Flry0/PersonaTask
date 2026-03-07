import { useRef } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Palette, Type, Sparkles, Layout, Database, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettings } from '@/hooks/useSettings';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

const colorOptions = [
  { name: 'Aurora', primary: '#6A00FF', secondary: '#00C2FF' },
  { name: 'Sunset', primary: '#FF6B35', secondary: '#F7931E' },
  { name: 'Ocean', primary: '#0077B6', secondary: '#00B4D8' },
  { name: 'Forest', primary: '#2D6A4F', secondary: '#40916C' },
];

const fontOptions = ['Rajdhani', 'Inter', 'Orbitron'];

export default function Settings() {
  const { settings, updateSetting, exportData, importData, clearAllData } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleThemeChange = (theme: string) => {
    updateSetting('theme', theme);
    toast.success(`Tema değiştirildi: ${theme}`);
  };

  const handleFontChange = (font: string) => {
    updateSetting('font', font);
    toast.success(`Yazı tipi değiştirildi: ${font}`);
  };

  const handleAnimationsToggle = () => {
    updateSetting('animationsEnabled', !settings.animationsEnabled);
    toast.success(settings.animationsEnabled ? 'Animasyonlar kapatıldı' : 'Animasyonlar açıldı');
  };

  const handleCompactModeToggle = () => {
    updateSetting('compactMode', !settings.compactMode);
    toast.success(settings.compactMode ? 'Kompakt mod kapatıldı' : 'Kompakt mod açıldı');
  };

  const handleExport = () => {
    exportData();
    toast.success('Veriler dışa aktarıldı');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importData(file);
      toast.success('Veriler içe aktarılıyor...');
    }
  };

  const handleClearData = () => {
    clearAllData();
  };

  return (
    <MainLayout>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImport}
        accept=".json"
        className="hidden"
      />

      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl md:text-4xl font-orbitron font-bold mb-2">
          <span className="text-gradient-aurora">Ayarlar</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          Uygulamayı kişiselleştir
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Theme Settings */}
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-aurora flex items-center justify-center">
              <Palette className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-orbitron font-semibold">Tema Ayarları</h3>
              <p className="text-sm text-muted-foreground">Renk paleti seç</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {colorOptions.map((option) => (
              <button
                key={option.name}
                onClick={() => handleThemeChange(option.name)}
                className={cn(
                  "p-4 rounded-xl border transition-all duration-300 hover:scale-105",
                  settings.theme === option.name ? "border-accent-purple glow-purple" : "border-border hover:border-accent-purple/50"
                )}
              >
                <div className="flex gap-2 mb-2">
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ background: option.primary }}
                  />
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ background: option.secondary }}
                  />
                </div>
                <span className="text-sm font-medium">{option.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Font Settings */}
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '150ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center">
              <Type className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <h3 className="font-orbitron font-semibold">Yazı Tipi</h3>
              <p className="text-sm text-muted-foreground">Font ailesi seç</p>
            </div>
          </div>

          <div className="space-y-2">
            {fontOptions.map((font) => (
              <button
                key={font}
                onClick={() => handleFontChange(font)}
                className={cn(
                  "w-full p-4 rounded-xl border text-left transition-all duration-300",
                  settings.font === font ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                )}
                style={{ fontFamily: font }}
              >
                <span className="text-lg">{font}</span>
                <p className="text-sm text-muted-foreground">
                  Örnek metin - The quick brown fox
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Glow Settings */}
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-orbitron font-semibold">Işık Efektleri</h3>
              <p className="text-sm text-muted-foreground">Glow yoğunluğu</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-muted-foreground">Glow Yoğunluğu</span>
                <span className="text-sm font-medium">{settings.glowIntensity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.glowIntensity}
                onChange={(e) => updateSetting('glowIntensity', parseInt(e.target.value))}
                className="w-full h-2 rounded-full appearance-none bg-muted cursor-pointer"
              />
            </div>
            <button
              onClick={handleAnimationsToggle}
              className="flex items-center justify-between p-3 rounded-xl bg-muted/30 w-full"
            >
              <span className="text-sm">Animasyonlar</span>
              <div className={cn(
                "w-12 h-6 rounded-full p-0.5 transition-colors",
                settings.animationsEnabled ? "bg-gradient-aurora" : "bg-muted"
              )}>
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white transition-transform",
                  settings.animationsEnabled ? "translate-x-6" : "translate-x-0"
                )} />
              </div>
            </button>
          </div>
        </div>

        {/* Layout Settings */}
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '250ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-accent-pink/20 flex items-center justify-center">
              <Layout className="w-5 h-5 text-accent-pink" />
            </div>
            <div>
              <h3 className="font-orbitron font-semibold">Arayüz</h3>
              <p className="text-sm text-muted-foreground">Varsayılan ekran & widget'lar</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
              <span className="text-sm">Varsayılan Açılış</span>
              <Select value={settings.defaultScreen} onValueChange={(value) => updateSetting('defaultScreen', value)}>
                <SelectTrigger className="w-[140px] bg-transparent border-none text-primary hover:bg-primary/10 transition-colors">
                  <SelectValue placeholder="Seçiniz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dashboard">Dashboard</SelectItem>
                  <SelectItem value="Akademik">Akademik</SelectItem>
                  <SelectItem value="Görevler">Görevler</SelectItem>
                  <SelectItem value="İnsanlar">İnsanlar</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
              <span className="text-sm">Sidebar Konumu</span>
              <div className="flex gap-1 p-0.5 bg-background/50 rounded-lg">
                <Button
                  size="sm"
                  variant={settings.sidebarPosition === 'left' ? 'neon' : 'ghost'}
                  className="h-7 text-[10px] px-2"
                  onClick={() => updateSetting('sidebarPosition', 'left')}
                >
                  SOL
                </Button>
                <Button
                  size="sm"
                  variant={settings.sidebarPosition === 'right' ? 'neon' : 'ghost'}
                  className="h-7 text-[10px] px-2"
                  onClick={() => updateSetting('sidebarPosition', 'right')}
                >
                  SAĞ
                </Button>
              </div>
            </div>
            <button
              onClick={handleCompactModeToggle}
              className="flex items-center justify-between p-3 rounded-xl bg-muted/30 w-full"
            >
              <span className="text-sm">Kompakt Mod</span>
              <div className={cn(
                "w-12 h-6 rounded-full p-0.5 transition-colors",
                settings.compactMode ? "bg-gradient-aurora" : "bg-muted"
              )}>
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white transition-transform",
                  settings.compactMode ? "translate-x-6" : "translate-x-0"
                )} />
              </div>
            </button>
          </div>
        </div>

        {/* Data Management */}
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-green-400/20 flex items-center justify-center">
              <Database className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h3 className="font-orbitron font-semibold">Veri Yönetimi</h3>
              <p className="text-sm text-muted-foreground">Yedekleme & geri yükleme</p>
            </div>
          </div>

          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start" onClick={handleExport}>
              Verileri Dışa Aktar
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={handleImportClick}>
              Verileri İçe Aktar
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start text-destructive hover:text-destructive"
              onClick={handleClearData}
            >
              Tüm Verileri Sil
            </Button>
          </div>
        </div>

        {/* About */}
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '350ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-aurora flex items-center justify-center">
              <Info className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-orbitron font-semibold">Hakkında</h3>
              <p className="text-sm text-muted-foreground">Uygulama bilgileri</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Versiyon</span>
              <span>1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tema</span>
              <span>{settings.theme}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Platform</span>
              <span>Web</span>
            </div>
            <div className="pt-3 border-t border-border">
              <p className="text-muted-foreground text-center">
                PersonaTask © 2024
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
