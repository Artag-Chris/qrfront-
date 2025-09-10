"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { QrCode, Download, Copy, Check, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { GenerateQrDto, UrlQrDto, ContactQrDto, WifiQrDto, QrResponseDto, QrType } from "@/types/qr-types"

export function QrGenerator() {
  const [activeTab, setActiveTab] = useState<QrType>("text")
  const [loading, setLoading] = useState(false)
  const [qrResult, setQrResult] = useState<QrResponseDto | null>(null)
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  // Form states
  const [textForm, setTextForm] = useState<GenerateQrDto>({ text: "" })
  const [urlForm, setUrlForm] = useState<UrlQrDto>({ url: "" })
  const [contactForm, setContactForm] = useState<ContactQrDto>({ firstName: "" })
  const [wifiForm, setWifiForm] = useState<WifiQrDto>({ ssid: "", password: "", security: "WPA" })

  const [apiUrl, setApiUrl] = useState("http://localhost:12345")

  const generateQr = async (type: QrType, data: any) => {
    setLoading(true)
    try {
      const endpoints = {
        text: "/api/qr/generate",
        url: "/api/qr/url",
        contact: "/api/qr/contact",
        wifi: "/api/qr/wifi",
      }

      const response = await fetch(`${apiUrl}${endpoints[type]}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      const result: QrResponseDto = await response.json()

      if (result.success) {
        setQrResult(result)
        toast({
          title: "¡QR generado exitosamente!",
          description: result.message,
        })
      } else {
        toast({
          title: "Error al generar QR",
          description: result.error || "Error desconocido",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (type: QrType) => {
    const forms = { text: textForm, url: urlForm, contact: contactForm, wifi: wifiForm }
    generateQr(type, forms[type])
  }

  const copyToClipboard = async () => {
    if (qrResult?.data?.qrCode) {
      await navigator.clipboard.writeText(qrResult.data.qrCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast({
        title: "Copiado al portapapeles",
        description: "El código QR en base64 ha sido copiado",
      })
    }
  }

  const downloadQr = () => {
    if (qrResult?.data?.qrCode) {
      const link = document.createElement("a")
      link.href = qrResult.data.qrCode
      link.download = `qr-code.${qrResult.data.format?.split("/")[1] || "png"}`
      link.click()
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-4">
          <QrCode className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold text-balance">Generador de Códigos QR</h1>
        </div>
        <p className="text-muted-foreground text-lg text-pretty">
          Crea códigos QR personalizados para texto, URLs, contactos y redes WiFi
        </p>
      </div>

      {/* API Configuration */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm">Configuración del API</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="URL del API (ej: http://localhost:12345)"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              className="flex-1"
            />
            <Badge variant="outline" className="px-3 py-2">
              {apiUrl ? "Configurado" : "Sin configurar"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Forms Section */}
        <div className="space-y-6">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as QrType)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="text">Texto</TabsTrigger>
              <TabsTrigger value="url">URL</TabsTrigger>
              <TabsTrigger value="contact">Contacto</TabsTrigger>
              <TabsTrigger value="wifi">WiFi</TabsTrigger>
            </TabsList>

            {/* Text QR Form */}
            <TabsContent value="text">
              <Card>
                <CardHeader>
                  <CardTitle>Código QR de Texto</CardTitle>
                  <CardDescription>Genera un QR con cualquier texto personalizado</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="text">Texto</Label>
                    <Textarea
                      id="text"
                      placeholder="Escribe tu texto aquí..."
                      value={textForm.text}
                      onChange={(e) => setTextForm({ ...textForm, text: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <Button onClick={() => handleSubmit("text")} disabled={!textForm.text || loading} className="w-full">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Generar QR de Texto
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* URL QR Form */}
            <TabsContent value="url">
              <Card>
                <CardHeader>
                  <CardTitle>Código QR de URL</CardTitle>
                  <CardDescription>Crea un QR que redirija a una página web</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="url">URL</Label>
                    <Input
                      id="url"
                      type="url"
                      placeholder="https://ejemplo.com"
                      value={urlForm.url}
                      onChange={(e) => setUrlForm({ ...urlForm, url: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="title">Título (opcional)</Label>
                    <Input
                      id="title"
                      placeholder="Título del enlace"
                      value={urlForm.title || ""}
                      onChange={(e) => setUrlForm({ ...urlForm, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Descripción (opcional)</Label>
                    <Input
                      id="description"
                      placeholder="Descripción del enlace"
                      value={urlForm.description || ""}
                      onChange={(e) => setUrlForm({ ...urlForm, description: e.target.value })}
                    />
                  </div>
                  <Button onClick={() => handleSubmit("url")} disabled={!urlForm.url || loading} className="w-full">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Generar QR de URL
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Contact QR Form */}
            <TabsContent value="contact">
              <Card>
                <CardHeader>
                  <CardTitle>Código QR de Contacto</CardTitle>
                  <CardDescription>Genera un QR con información de contacto (vCard)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">Nombre *</Label>
                      <Input
                        id="firstName"
                        placeholder="Juan"
                        value={contactForm.firstName}
                        onChange={(e) => setContactForm({ ...contactForm, firstName: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Apellido</Label>
                      <Input
                        id="lastName"
                        placeholder="Pérez"
                        value={contactForm.lastName || ""}
                        onChange={(e) => setContactForm({ ...contactForm, lastName: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="phone">Teléfono</Label>
                    <Input
                      id="phone"
                      placeholder="+1234567890"
                      value={contactForm.phone || ""}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="juan@ejemplo.com"
                      value={contactForm.email || ""}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="company">Empresa</Label>
                    <Input
                      id="company"
                      placeholder="Mi Empresa"
                      value={contactForm.company || ""}
                      onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="website">Sitio Web</Label>
                    <Input
                      id="website"
                      placeholder="https://miempresa.com"
                      value={contactForm.website || ""}
                      onChange={(e) => setContactForm({ ...contactForm, website: e.target.value })}
                    />
                  </div>
                  <Button
                    onClick={() => handleSubmit("contact")}
                    disabled={!contactForm.firstName || loading}
                    className="w-full"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Generar QR de Contacto
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* WiFi QR Form */}
            <TabsContent value="wifi">
              <Card>
                <CardHeader>
                  <CardTitle>Código QR de WiFi</CardTitle>
                  <CardDescription>Permite conexión automática a una red WiFi</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="ssid">Nombre de la Red (SSID) *</Label>
                    <Input
                      id="ssid"
                      placeholder="Mi_Red_WiFi"
                      value={wifiForm.ssid}
                      onChange={(e) => setWifiForm({ ...wifiForm, ssid: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="password">Contraseña *</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="contraseña_segura"
                      value={wifiForm.password}
                      onChange={(e) => setWifiForm({ ...wifiForm, password: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="security">Tipo de Seguridad</Label>
                    <Select
                      value={wifiForm.security}
                      onValueChange={(value: "WPA" | "WEP" | "nopass") => setWifiForm({ ...wifiForm, security: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="WPA">WPA/WPA2</SelectItem>
                        <SelectItem value="WEP">WEP</SelectItem>
                        <SelectItem value="nopass">Sin contraseña</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={() => handleSubmit("wifi")}
                    disabled={!wifiForm.ssid || !wifiForm.password || loading}
                    className="w-full"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Generar QR de WiFi
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* QR Result Section */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resultado del QR</CardTitle>
              <CardDescription>
                {qrResult ? "Tu código QR está listo" : "Aquí aparecerá tu código QR generado"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {qrResult?.success && qrResult.data?.qrCode ? (
                <div className="space-y-4">
                  <div className="flex justify-center">
                    <div className="bg-white p-4 rounded-lg shadow-sm border">
                      <img
                        src={qrResult.data.qrCode || "/placeholder.svg"}
                        alt="Código QR generado"
                        className="max-w-full h-auto"
                        style={{ maxWidth: "300px" }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Formato: {qrResult.data.format}</span>
                      <span>Tamaño: {qrResult.data.size}px</span>
                    </div>

                    <Separator />

                    <div className="flex gap-2">
                      <Button onClick={copyToClipboard} variant="outline" className="flex-1 bg-transparent">
                        {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                        {copied ? "Copiado" : "Copiar Base64"}
                      </Button>
                      <Button onClick={downloadQr} variant="outline" className="flex-1 bg-transparent">
                        <Download className="h-4 w-4 mr-2" />
                        Descargar
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <QrCode className="h-16 w-16 mb-4 opacity-50" />
                  <p className="text-center">
                    Selecciona un tipo de QR y completa el formulario para generar tu código
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* API Response Details */}
          {qrResult && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Detalles de la Respuesta</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estado:</span>
                    <Badge variant={qrResult.success ? "default" : "destructive"}>
                      {qrResult.success ? "Exitoso" : "Error"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Mensaje:</span>
                    <span className="text-right max-w-[200px] text-pretty">{qrResult.message}</span>
                  </div>
                  {qrResult.error && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Error:</span>
                      <span className="text-right max-w-[200px] text-pretty text-destructive">{qrResult.error}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default QrGenerator
